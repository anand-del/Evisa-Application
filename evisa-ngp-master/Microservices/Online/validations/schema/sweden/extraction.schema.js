/**
 * Extraction Service
 * Parameters validation for Extraction Service
 */
module.exports = {
	"v1.extraction.uploadDocumentBuffer": {
		$$strict: true,
		buffer: {
			type: "object",
			strict: true,
			props: {
				type: { type: "string" },
				data: { type: "array" }
			}
		},
		docType: { type: "string", required: true },
		subType: { type: "string", required: true },
		mimeType: { type: "string", required: true },
		countryName: { type: "string", required: true },
		cultureCode: { type: "string", required: true },
		uploadId: { type: "string", required: true },
		webSocketSessionId: { type: "string", required: true }
	},
	"v1.extraction.getDocumentExtractedDetailsById": {
		$$strict: true,
		identifier: { type: "string", required: true },
		client: { type: "string", required: true }
	}
};
