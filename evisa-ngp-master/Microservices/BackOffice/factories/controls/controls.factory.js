/* eslint-disable require-jsdoc */
const { commonRepository } = require("./../../repositories");
const { commonUtility } = require("./../../utility");

const controlFactory = {};

const inputControl = () => ({ type: "text" });

const dropDownControl = async (props, routeType) => {
	const data = await commonRepository.getMasterData(props);
	if (
		commonUtility.strictCompare(props.tableName, "MstNationality") &&
	commonUtility.strictCompare(routeType, "LstRoute") &&
	!commonUtility.strictCompare(props.columnName, "travellingTo")
	) {
		data.unshift({
			description: "All",
			id: "*",
			masterCode: "ALL",
			name: "All",
			sequenceNumber: 0,
		});
	}
	return { type: "dropdown", master: data };
};

const textAreaControl = () => ({ type: "textarea" });
const toggleControl = () => ({ type: "toggle" });
const datePickerControl = () => ({ type: "datepicker" });
const linkControl = () => ({ type: "link" });
const fileControl = (fileName) => ({ type: "file",fileName: `${fileName}.txt`, keyName: fileName });

controlFactory.createControl = async (
	props,
	{ cultureCode, multitenancyId, client },
	routeType
) => {
	let baseControl = {
		key: props.COLUMN_NAME,
		label: props.COLUMN_NAME,
		required:
      props.IS_NULLABLE === "NO" && !props.IDENTITY_COLUMN ? true : false,
		maxLength: props.CHARACTER_MAXIMUM_LENGTH
			? props.CHARACTER_MAXIMUM_LENGTH
			: "",
		autoIncrement: props.IDENTITY_COLUMN ? true : false,
	};
	props.DATA_TYPE = props.DATA_TYPE.toLowerCase();
	switch (true) {
		case props.PRIMARY_TABLE !== null:
			baseControl = Object.assign(
				baseControl,
				await dropDownControl(
					{
						cultureCode,
						multitenancyId,
						tableName: props.PRIMARY_TABLE.substr(
							props.PRIMARY_TABLE.indexOf(".") + 1
						),
						columnName: props.COLUMN_NAME,
						client,
					},
					routeType
				)
			);
			break;
		case props.DATA_TYPE === "nvarchar" &&
      props.CHARACTER_MAXIMUM_LENGTH === -1:
			baseControl = Object.assign(baseControl, textAreaControl());
			break;
		case props.DATA_TYPE === "bit":
			baseControl = Object.assign(baseControl, toggleControl());
			break;
		case props.DATA_TYPE === "date":
		case props.DATA_TYPE === "datetime":
			baseControl = Object.assign(baseControl, datePickerControl());
			break;
		case props.DATA_TYPE === "link":
			baseControl = Object.assign(baseControl, linkControl());
			break;
		case props.DATA_TYPE === "file":
			baseControl = Object.assign(baseControl, fileControl(props.fileName));
			break;
		default:
			baseControl = Object.assign(baseControl, inputControl());
			break;
	}
	return baseControl;
};

module.exports = controlFactory;
