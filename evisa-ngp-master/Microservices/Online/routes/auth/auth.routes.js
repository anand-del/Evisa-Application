/**
 * @module UserRoutes
 * @description Routes for User
 */

module.exports = {
	"OPTIONS /auth/registration": "v1.auth.registration",
	"POST /auth/registration": "v1.auth.registration",
	"OPTIONS /auth/generate-otp": "v1.auth.generateOTP",
	"POST /auth/generate-otp": "v1.auth.generateOTP",
	"OPTIONS /auth/login": "v1.auth.login",
	"POST /auth/login": "v1.auth.login",
	"OPTIONS /auth/logout": "v1.auth.logout",
	"POST /auth/logout": "v1.auth.logout",
	"OPTIONS  /auth/check-email-exist": "v1.auth.checkEmailExist",
	"POST  /auth/check-email-exist": "v1.auth.checkEmailExist",
	"OPTIONS /auth/activate": "v1.auth.activateUser",
	"POST  /auth/activate": "v1.auth.activateUser",
	"OPTIONS /auth/verify-otp": "v1.auth.verifyOTP",
	"POST /auth/verify-otp": "v1.auth.verifyOTP",
};
