const fs = require("fs");
const replaceFile = require("replace-in-file");
const package = require("./package.json");
const angular = require("./angular.json");
const buildVersion = package.version;
let buildPath = "\\";
const defaultProject = angular.defaultProject;
const appendUrl = "?v=" + buildVersion;

const getNestedObject = (nestedObj, pathArr) => {
  return pathArr.reduce(
    (obj, key) => (obj && obj[key] !== "undefined" ? obj[key] : undefined),
    nestedObj
  );
};

const relativePath = getNestedObject(angular, [
  "projects",
  defaultProject,
  "architect",
  "build",
  "options",
  "outputPath",
]); // relative build path
buildPath += relativePath.replace(/[/]/g, "\\");
const indexPath = __dirname + "/" + relativePath + "/" + "index.html";

console.log("Angular build path:", __dirname, buildPath);
console.log("Change by buildVersion:", buildVersion);

fs.readdir(__dirname + "/" + relativePath, (err, files) => {
  files.forEach((file) => {
    if (
      file.match(
        /^(es2015-polyfills|main|polyfills|vendor|runtime|scripts|styles)+([a-z0-9.\-])*(js|css)$/g
      )
    ) {
      console.log("Current Filename:", file);
      const currentPath = file;
      const changePath = file + appendUrl;
      changeIndex(currentPath, changePath);
    }
  });
});

function changeIndex(currentfilename, changedfilename) {
  const options = {
    files: indexPath,
    from: currentfilename,
    to: changedfilename,
    allowEmptyPaths: false,
  };

  try {
    let changedFiles = replaceFile.sync(options);
    if (changedFiles.length == 0) {
      console.log("File updated failed");
    } else if (changedFiles[0].hasChanged === false) {
      console.log("File already updated");
    }
  } catch (error) {
    console.error("Error occurred:", error);
    throw error;
  }
}
