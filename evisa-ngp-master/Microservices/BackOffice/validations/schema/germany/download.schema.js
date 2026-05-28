/**
 * Download Service
 * Parameters validation for Download Service
 */
module.exports = {
	"v1.download.downloadReport": {
		$$strict: true,
		name: { type: "string", required: true, min: 1, max: 100 },
	},
};
