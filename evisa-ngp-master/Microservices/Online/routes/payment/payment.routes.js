/**
 * @module PaymentRoutes
 * @description Routes for Payment
 */
module.exports = {
	"OPTIONS /payment/pre-payment": "v1.payment.getPrePayment",
	"GET /payment/pre-payment": "v1.payment.getPrePayment",
	"OPTIONS /payment/post-payment": "v1.payment.getPostPayment",
	"GET /payment/post-payment": "v1.payment.getPostPayment",
	// For post pg payment success
	"OPTIONS /payment/submit-post-payment": "v1.payment.submitPostPayment",
	"POST /payment/submit-post-payment": "v1.payment.submitPostPayment",
	"OPTIONS /payment/notification": "v1.payment.notification", // Server to Server call
	"POST /payment/notification": "v1.payment.notification", // Server to Server call
	"OPTIONS /payment/download": "v1.payment.download",
	"GET /payment/download": "v1.payment.download",
	"OPTIONS /payment": "v1.payment.payment",
	"POST /payment": "v1.payment.payment",
	"OPTIONS /payment/submit": "v1.payment.submitPayment",
	"POST /payment/submit": "v1.payment.submitPayment",
	"OPTIONS /payment/validation": "v1.payment.validation",
	"GET /payment/validation": "v1.payment.validation",
	"OPTIONS /payment/route-fees": "v1.payment.routeFees",
	"GET /payment/route-fees": "v1.payment.routeFees",
	// Adyen Drop In
	"OPTIONS /payment/get-origin-keys": "v1.payment.getOriginKeys",
	"POST /payment/get-origin-keys": "v1.payment.getOriginKeys",// Note:- This API is not used in the application

};
