/**
 * Created by tejas shinde on 08/31/2018.
 */
'use strict';

const actionStatus = Object.freeze({'success' : 101, 'fail' : 102, 'error' : 103, 'authenticatonFailed' : 104,
                        'accessDenied' : 105, 'invalidXml' : 106, 'exception' : 107, 'noAction' : 108, 'noRecordsFound' : 109});

const ministryVisaResponseStatus = Object.freeze({'visaUnderReview' : '0', 'VisaGranted' : '1', 'visaNonGranted' : '2',
                              'VisaCanceled' : '4', 'VFSIncomplete' : '5'});

const offlineStatus = Object.freeze({'recommended' : 'Recommended', 'missingDocuments' : 'MissingDocuments', 'mofaHold' : 'MOFAHold',
                                'mofaVisaApproved' : 'MOFAVisaApproved', 'mofaRejected' : 'MOFARejected', 'mofaVisaCanceled' : 'MOFAVisaCanceled',
                              'eVisaSent' : 'E-VisaSent', 'vfsIncomplete' : 'VFSIncomplete', 'dataTransmittedToMOFA' : 'DataTransmittedToMOFA'})

const screenName = Object.freeze({'vfsInboundServiceAPI' : 'VFS Inbound Service API Request', 'eVisaScheduler' : 'eVisa Posting Scheduler',
                              'eVisaPDFScheduler' : 'eVisa PDF Scheduler'});

module.exports = {
  actionStatus : actionStatus,
  mofaResStatus : ministryVisaResponseStatus,
  offlineStatus : offlineStatus,
  screenName : screenName
}
