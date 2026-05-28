/**
 * Created by tejas shinde on 08/20/2018.
 */
'use strict';
const transform = require('sharp');
const sizeOf = require('buffer-image-size');
const utils = require('../../../utility/common-utility_manager');
const queries = require('./queries');

const resizeimage = {};

resizeimage.getResizedImg = async (document, imgData, SharepointLink, ApplicantDocId) => {

  let RESIZED_BASE64_STRING = '';
  try {
      let buffer = '';
      if(imgData) {
          buffer = Buffer.from(imgData,'binary');
      } 
    //   else {
    //     buffer = await utils.sharePointDownload(SharepointLink);
    //     await queries.updateTable('TrnApplicantDocument', {'FileContent' : buffer}, {key: 'ApplicantDocId',value: ApplicantDocId});
    // }
    if(document.includes('Photograph 2x2')) {
      const dimensions = sizeOf(buffer);
      let image_width = dimensions.width;
      let image_height = dimensions.height;

      //resize image as per specified 7:9 ratio
      const newImage_width = 413;
      const newImage_height = 531;

      const data = await resizeimage.transformImage(buffer, newImage_width , newImage_height);
      RESIZED_BASE64_STRING = data.toString('base64');
    } else {
      RESIZED_BASE64_STRING = buffer.toString('base64');
    }
  } catch (err) {
    RESIZED_BASE64_STRING = '';
  }
  return RESIZED_BASE64_STRING;
}

resizeimage.calculateAspectRatioFit = (srcWidth, srcHeight , maxWidth, maxHeight) => {
  //const actual_width = srcWidth / 7;
  //return { width: (actual_width * 7), height: (actual_width * 9) };

    const ratio = Math.min(maxWidth / srcWidth, maxHeight / srcHeight);

    return { width: srcWidth*ratio, height: srcHeight*ratio };
}

resizeimage.transformImage = (buffer, width, heigth) => {
  return transform(buffer).resize(width, heigth)
    .toFormat('jpeg')
    .toBuffer()
    .then((data) => {
      return data;
    });
}

module.exports = resizeimage;