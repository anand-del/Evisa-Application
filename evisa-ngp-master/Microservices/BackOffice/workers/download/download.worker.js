/**
 * @module DownloadWorker
 * @description Download Worker for Download Service
 * @author KenySushant
 */
const xlsx = require("node-xlsx");
const fs = require("fs");
const path = require("path");
const moment = require("moment");
const { response } = require("./../../utility");

module.exports.downloadReport = async (ctx) => {
	const {
		name
	} = ctx.params;

	const client = ctx.meta.details.employee.client;

	const report = await ctx.call("v1.report.getReport", { name, client });

	const buffer = xlsx.build([{
		name,
		data: report
	}]);

	const directory = path.join(__dirname, "reports", `${moment().format("DD-MM-YYYY")}.xlsx`);

	await fs.promises.writeFile(directory, buffer);

	process.nextTick(async () => {
		await fs.promises.unlink(directory);
	});

	return response.success.send(ctx, {
		data: fs.createReadStream(directory),
		responseType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
	});
};
