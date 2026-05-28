const sqlProcess = require("../connection");
const { commonUtility } = require("../utility");
const config = require("../configuration/configuration")()


module.exports.extraAddOnsTemplateBindingData = async (client, templateName, addOnsTemplateBindingData, getTemplate) => {
    if (client === 'mt' && templateName === config.email.emailTemplates.ONLINE_EVISA_EMAIL) {
        const vfsBaseUrl = config.VFS_BASE_URL || "https://visa.vfsglobal.com/";
        const vfsLoginEndpoint = config.VFS_LOGIN_ENDPOINT || "/mft/login";
        const masterCodeResidency = await getMasterCodeResidency(addOnsTemplateBindingData.WebRefNumber, client);
        if (!masterCodeResidency)
            return;

        addOnsTemplateBindingData.vfsLoginUrl = vfsBaseUrl + masterCodeResidency + "/" + getTemplate.languageCode + vfsLoginEndpoint
    }
}

const getMasterCodeResidency = async (webRefNo, client) => {
    if (!webRefNo)
        return null;

    try {
        const query = `select MN.masterCode from TrnApplicationTrack TAT JOIN MstNationality MN on TAT.residencyId = MN.id where webRefNo = @webRefNo`
        let values = [
            { key: "webRefNo", value: webRefNo }
        ];
        const response = await sqlProcess.executeQuery(query, values, client);
        const result = commonUtility.extractDataFromQueryOutput(response)
        if (result && result.length)
            return result[0].masterCode;
        return null;
    } catch (error) {
        console.log(error)
        return null;
    }

}