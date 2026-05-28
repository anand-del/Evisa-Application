/**
 * @module ExtractionAccessory
 * @description Extraction accessory for Extraction Worker
 * @author KenySushant
 */
const { Worker, isMainThread, parentPort, workerData } = require("worker_threads");

/**********************Static Private Helpers of Extraction Accessory**********************/
/**
 * Remove locationId and confidence from Taiger results
 *
 * @param {Array} results Results from Taiger Extracted Details
 * @returns {Array} Cleaned results
 *
 * @example
 * const uncleanedResults = [
 *     { foo: 'xyz', locationId: Object, confidence: "90.0" },
 *     { xoo: 'pqr', locationId: Object, confidence: "90.0" }
 * ];
 * const cleanedResults = cleanTaigerResults(results); // [{ foo: 'xyz' }, { xoo: 'pqr' }]
 */
const cleanTaigerResults = (results) => {
	const replica = [...results];
	const cleanedResults = replica.map(e => {
		delete e.locationId;
		delete e.confidence;
		return e;
	});
	return cleanedResults;
};

/**
 * Convert results array to object
 *
 * @param {Array} results Clean results from Taiger Extracted Details
 * @returns {Object} Cleaned and formatted Taiger result
 *
 * @example
 * const cleanedResults = [{ foo: 'xyz' }, { xoo: 'pqr' }];
 * const results = convertTaigerResultsArrayToObject(cleanedResults); // { foo: xyz, xoo: pqr }
 */
const convertTaigerResultsArrayToObject = (results) => {
	const object = {};
	let length = results.length;
	while (length--) {
		object[Object.keys(results[length])[0]] = results[length][Object.keys(results[length])[0]];
	}
	return object;
};

if (isMainThread) {
	/**
	 * Format taiger results into an object
	 *
	 * @param {Array} results Results from Taiger Extracted Details
	 * @returns {Object} Promise which will return formatted results once resolved
	 *
	 * @example
	 * const taigerResults = [
	 *     { foo: 'xyz', locationId: Object, confidence: "90.0" },
	 *     { xoo: 'pqr', locationId: Object, confidence: "90.0" }
	 * ];
	 *
	 * const formattedResults = accessories.formatTaigerResults(taigerResults); // { foo: 'xyz', xoo: 'pqr' }
	 */
	module.exports.formatTaigerResults = (results) => {
		return new Promise((resolve, reject) => {
			const worker = new Worker(__filename, {
				workerData: results
			});
			worker.on("message", resolve);
			worker.on("error", reject);
			worker.on("exit", (code) => {
				if (code !== 0)
					reject(new Error(`Worker stopped with exit code ${code}`));
			});
		});
	};
} else {
	const results = workerData;
	const cleanedResults = cleanTaigerResults(results);
	const formattedObject = convertTaigerResultsArrayToObject(cleanedResults);
	parentPort.postMessage(formattedObject);
}
