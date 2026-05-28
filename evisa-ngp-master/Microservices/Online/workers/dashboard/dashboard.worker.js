/**
 * @module DashboardWorker
 * @description Dashboard worker
 * @author Yogesh Nishad
 */
const path = require("path");
const fs = require("fs");
const archiver = require("archiver");
const { dashboardRepository } = require("../../repositories");
const { commonUtility, response, statusCode } = require("./../../utility");

const { configurationFactory } = require("./../../factories");
const { encryption } = require("./../../utility");
const piSalt = configurationFactory().app_config.encryption.pii_salt;
module.exports.getApplications = async function (ctx) {
	try {
		const { requestType } = ctx.params;
		const {
			client,
			userId,
			cultureCode,
			multitenancyId,
		} = ctx.meta.details.user;

		const query = {
			cultureCode,
			userId,
			multitenancyId,
			requestType,
		};
		let dashboardDetails = await dashboardRepository.getApplications(
			query,
			client
		);

		if (dashboardDetails && dashboardDetails.length) {
			let primaryGroup= [...new Set(dashboardDetails.map(e => e.applicantGroupAlphId))];
			for (let index = 0; index < primaryGroup.length; index++) {
				const item = dashboardDetails.filter((ele) => (ele.applicantGroupAlphId===primaryGroup[index]))[0];
				for (let appIndex = 0; appIndex < dashboardDetails.length; appIndex++) {
					const element = dashboardDetails[appIndex];
					if (
						commonUtility.strictCompare(
							item.applicantGroupAlphId,
							element.applicantGroupAlphId
						)
					) {
						if (element.applicantName) {
							element.applicantName = encryption
								.decrypt(element.applicantName, piSalt)
								.trim();
						}
						const othersObj = element.others ? JSON.parse(element.others) : {};
						for (let [key, value] of Object.entries(othersObj)) {
							const obj = {};
							obj[key] = value;
							Object.assign(element, obj);
						}
						delete element["others"];
						if (
							primaryGroup[index].applicantsList &&
							primaryGroup[index].applicantsList.length
						) {
							primaryGroup[index].applicantsList.push({ ...element });
						} else {
							primaryGroup[index] = {};
							primaryGroup[index].applicantGroupAlphId =
								item.applicantGroupAlphId;
							primaryGroup[index].groupMFAKey =
								item.groupMFAKey;
							primaryGroup[index].applicantsList = [{ ...element }];
						}
					}
				}
			}

			return response.success.send(ctx, { data: primaryGroup });
		}

		return response.success.send(ctx, { data: [] });
	} catch (e) {
		throw new response.error.APIError(
			statusCode.HttpStatus[500].INTERNAL_SERVER_ERROR
		);
	}
};

module.exports.getApplicationsStatus = async function (ctx) {
	const { applicantGroupAlphId, applicationAlphId } = ctx.params;
	const { client, userId, cultureCode, multitenancyId } = ctx.meta.details.user;

	const query = {
		cultureCode,
		userId,
		multitenancyId,
		applicantGroupAlphId,
		applicationAlphId,
	};

	const dashboardDetails = await dashboardRepository.getApplicationsStatus(
		query,
		client
	);

	if (dashboardDetails) {
		return response.success.send(ctx, { data: dashboardDetails });
	}

	return response.success.send(ctx, {
		responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
	});
};

module.exports.deleteApplicationGroup = async function (ctx) {
	const { applicantGroupAlphId } = ctx.params;
	const { client, userId, cultureCode, multitenancyId } = ctx.meta.details.user;

	const query = {
		cultureCode,
		userId,
		multitenancyId,
		applicantGroupAlphId,
	};

	const deleteApplicationDetails = await dashboardRepository.deleteApplicationGroup(
		query,
		client
	);

	if (deleteApplicationDetails) {
		return response.success.send(ctx, {
			data: {
				message: commonUtility.extractSqlOutputFromObject(
					deleteApplicationDetails
				),
			},
		}); // TODO implementing error message for  database response
	}

	return response.success.send(ctx, {
		responseStatus: statusCode.HttpStatus[220].DATA_NOT_FOUND,
	});
};

/**
 * dowbload all documents
 *
 * @param {object} ctx Service context
 * @returns {object} HTTP Response
 */
module.exports.downloadDocument = async function (ctx) {
	const { applicationAlphId } = ctx.params;
	const { multitenancyId, client, userId } = ctx.meta.details.user;
	const documentContents = await dashboardRepository.getDocumentWithContent({
		multitenancyId,
		applicationAlphId,
		client,
		userId,
	});

	if (documentContents.length >= 1) {
		const zipFilePath = path.join(__dirname, `${Date.now()}.zip`);
		const writeToFileRes = await writeToFile(zipFilePath, documentContents);
		if (writeToFileRes) {
			const data = fs.readFileSync(zipFilePath);
			fs.promises.unlink(zipFilePath);
			ctx.meta.$responseType = "application/zip";
			return commonUtility.bufferStream(Buffer.from(data, "binary"));
		}
	} else {
		return response.success.send(ctx, {
			responseStatus: statusCode.HttpStatus[404].DATA_NOT_FOUND,
		});
	}
};

/**
 * write to file
 * @param {string} zipFilePath file path
 * @param {Array} documentContents array of documents
 * @returns {boolean} return promise
 **/
const writeToFile = (zipFilePath, documentContents) => {
	return new Promise((resolve, reject) => {
		const output = fs.createWriteStream(zipFilePath);
		const archive = archiver("zip");

		archive.on("error", (err) => {
			reject(err);
		});

		archive.pipe(output);

		for (const document of documentContents) {
			archive.append(Buffer.from(document.FileContent, "binary"), {
				name: document.fileName,
			});
		}

		archive.finalize();
		output.on("close", () => {
			output.close();
			resolve(true);
		});
	});
};
