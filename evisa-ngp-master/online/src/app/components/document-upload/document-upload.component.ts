import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { PreviewUploadDocumentModalComponent } from '@components/preview-upload-document-modal/preview-upload-document-modal.component';
import { FileSystemFileEntry, NgxFileDropEntry } from 'ngx-file-drop';
import { BaseFormComponent } from '@components/base-form/base-form.component';
import { Constants, ERRORS, ROUTE_NAMES } from '@models/constants';
import { FormGroup, FormControl, Validators } from '@angular/forms';
import { DomSanitizer } from '@angular/platform-browser';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { filter, take } from 'rxjs/operators';
import { HttpParams } from '@angular/common/http';
import { CommonDialogBoxComponent } from '@components/common-dialog-box/common-dialog-box.component';
import { UtilityService } from '@utilities/services/utility.service';
import { ApplicantInfo, DependantDocument } from '@models/common';
import { ImageCropModalComponent } from '../image-crop-modal/image-crop-modal.component';
import { CoreSessionService, CoreDataShareService, CoreCommonService } from '@vapnpm/vap-dynamic-form';
@Component({
  selector: 'app-document-upload',
  templateUrl: './document-upload.component.html'
})
export class DocumentUploadComponent extends BaseFormComponent implements OnInit {
  public files: NgxFileDropEntry[] = [];
  scope: any = this;
  form: FormGroup = new FormGroup({});
  documentList: Array<DependantDocument> = [];

  //02-08-2023
  documentList1 :Array<DependantDocument> = [];
  CONSTANTS: any = Constants;
  // TODO: Move this to base form and use as common
  applicationStatus: string;
  showReplacePopup: boolean;
  pageType: string;
  routeName: any = ROUTE_NAMES;
  fileUploaded: boolean;
  currentApplicantStatus: boolean;
  primaryApplicantDetails: ApplicantInfo;
  primaryDocumentList: Array<DependantDocument> = [];
  navigationUrl: string = null;
  currentApplicantDocId: string = undefined;
  subDocList: Array<any> = [];
  keyString: any;

  constructor(
    public dialog: MatDialog,
    private domSanitizer: DomSanitizer,
    private routerService: Router,
    private activatedRoute: ActivatedRoute,
    public utilityService: UtilityService,
    private changeDetector: ChangeDetectorRef,
    public coreDataShareService: CoreDataShareService
  ) {
    super();
    this.applicationStatus = '';
    this.currentApplicantStatus = true;
    this.fileUploaded = false;
    this.showReplacePopup = false;
    // INFO: Switching between applicants from left panel requires below code to reload the component
    // if applicants have same status(component) below snippet should be required in constructor of each
    // component. https://github.com/angular/angular/issues/17473
    this.subs.sink = this.routerService.events.pipe(filter((event: any) => event instanceof NavigationEnd)).subscribe((e: any) => {
      this.navigationUrl = e['url'];
      this.keyString = this.navigationUrl.split('key=')[1];
      // set the page type based on route name
      if (this.utilityService.strictCompare(this.activatedRoute.routeConfig.path, ROUTE_NAMES.DOCUMENT_UPLOAD)) {
        this.pageType = ROUTE_NAMES.DOCUMENT_UPLOAD; // for document upload
      } else {
        this.pageType = ROUTE_NAMES.ADDITIONAL_DOCUMENT; // for additional document upload
      }

      this.initBaseForm(Constants.modules.DOCUMENT_UPLOAD);
      this.initForm();
    });
  }

  /**
   * Initialize the component
   */
  //02-08-2023
  /**
   * Method is use to check the copied allowed document
   * @param doc - document list
   */
   ngOnInit(): void {
    
    this.utilityService.disableBrowswerBack();
    // this.documentList.push(this.getDocList());
    // console.log("documentList = ", this.documentList);
    
  }

  //02-08-2023 : thai Ext tooltip
  thaiExtTooltip(documentListData){

    console.log("this.coreDataShareService = ", this.coreDataShareService);
    
    let a =this.coreDataShareService['formData'].eligibilityCriteria.value['currentVisaCategoryId']

let b = this.coreDataShareService['formData'].eligibilityCriteria.value['currentVisaSubCategoryId']

let c = this.coreDataShareService['formData'].eligibilityCriteria.value['visaCategoryId']

let d = this.coreDataShareService['formData'].eligibilityCriteria.value['visaSubCategoryId']

if(this.sessionService.tenent == "thai"){
//b == 1 to 11.

if ( (( b == 8  || b == 11 || b == 6 || b== 7 || b == 1 || b == 3 || b == 2 || b== 4 || b== 5 || b == 9 || b == 10) && a == 1 && c == 11 && d == 19 ) 
|| ( a==3 && b ==13 && c ==11 && d ==32) || ( a ==3 && b ==13 && c ==12 && d ==29) 
|| (a == 4 && b == 14 && c == 11 && d == 39) || ( a== 2 && b ==12 && c == 11 && d ==15) ){


  documentListData.forEach((val)=>{
    if (val.displayName == "Letter of confirmation and request for a temporary stay")
  

  val.toolTip = "Letter of confirmation and request for a temporary stay from the embassy and consulate in Thailand. (The Embassy have the right and authority to issue or refuse a letter of confirmation and request for a temporary stay in accordance with their regulations)"
})
}

}

  }

  /**
   * This method will initialize the form
   */
  private async initForm(): Promise<void> {
    this.documentList = await this.getDocList();
 
    console.log("this.sessionService.tenent = ",this.sessionService.tenent);

    if(this.sessionService.tenent == "thai"){
    this.thaiExtTooltip(this.documentList);
    }

    this.subs.sink = this.commonService.primaryApplicantData$.pipe(take(2)).subscribe(async (applicant: ApplicantInfo) => {
      if (Object.keys(applicant).length) {
        this.currentApplicantStatus = this.utilityService.strictCompare(applicant.applicationAlphId, this.sessionService.applicantAplhaId);
        this.primaryApplicantDetails = applicant;
        if (!this.currentApplicantStatus) {
          this.primaryDocumentList = await this.getUploadDocumentList(
            applicant?.routeId.toString(),
            applicant?.visaCategoryId,
            applicant?.visaTypeId,
            applicant?.applicationAlphId,
            this.sessionService.documentIdentifierId
              ? this.sessionService.documentIdentifierId
              : this.sessionService.getStateId
              ? this.sessionService.getStateId
              : ''
          );
          this.primaryDocumentList = this.primaryDocumentList.filter((v: any) => v.data.length > 0);
        }
      }
    });

    this.applicationStatus = this.sessionService.applicationStatus;
    if (Object.keys(this.documentList).length) {
      this.form = this.constructForm(this.documentList);
    }
  }

  /**
   * Based on page type, this method will fetch the documents list from the server
   */
  private async getDocList(): Promise<any> {
    try {
      this.currentApplicantDocId = undefined;
      if (this.utilityService.strictCompare(this.pageType, ROUTE_NAMES.DOCUMENT_UPLOAD)) {
        this.fileUploaded = false;
        const data = await this.getUploadDocumentList(
          this.sessionService.routeId.toString(),
          this.sessionService.currentApplicantVisaCat,
          this.sessionService.currentApplicantVisaType,
          this.sessionService.applicantAplhaId,
          this.sessionService.documentIdentifierId
            ? this.sessionService.documentIdentifierId
            : this.sessionService.getStateId
            ? this.sessionService.getStateId
            : ''
        );
        this.subDocList = [];
        data.forEach((e) => {
          this.subDocList.push(...e.data);
        });
        return data;
      } else {
        const data = await this.httpService
          .doGet(
            Constants.api.getPendingDocs,
            new HttpParams()
              .set('applicantGroupAlphId', this.sessionService.applicantGroupAplhaId)
              .set('applicationAlphId', this.sessionService.applicantAplhaId)
          )
          .toPromise()
          .catch((error) => {
            this.logger.error(error);
            throw error;
          });
        this.subDocList = [];
        data.forEach((e) => {
          this.subDocList.push(...e.data);
        });
        return data;
      }
    } catch (error) {
      this.logger.error(`Error Status: ${error.status}\nMessage: ${error.message}`);
    }
  }

  /**
   * Based on page type, this method will fetch the documents list from the server
   * @param routeId - Route ID
   * @param visaCategoryId - Visa category ID
   * @param visaTypeId - Visa type ID
   * @param applicationAlphId - Application Alph ID
   * @param documentIdentifierId - DocumentIdentifie ID
   */
  private getUploadDocumentList(
    routeId: string,
    visaCategoryId: string,
    visaTypeId: string,
    applicationAlphId: string,
    documentIdentifierId: string
  ): any {
    return this.httpService
      .doGet(
        Constants.api.getAllDocuments,
        new HttpParams()
          .set('routeId', routeId)
          .set('visaCategoryId', visaCategoryId)
          .set('visaTypeId', visaTypeId)
          .set('applicationAlphId', applicationAlphId)
          .set('documentIdentifierId', documentIdentifierId)
      )
      .toPromise()
      .catch((error) => {
        this.logger.error(error);
        throw new Error(error);
      });
  }

  /**
   * Method is use to check the copied allowed document
   * @param doc - document list
   */
  isCopiedAllowedCheck(doc: any): boolean {
    try {
      return (
        doc?.allowCopyDocument &&
        !this.currentApplicantStatus &&
        this.primaryDocumentList.some((v: any) => this.utilityService.strictCompare(v.documentId, doc?.documentId))
      );
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }

  /**
   * This method will construct the form with document list received
   * @param docsList - documents list received from server
   */
  private constructForm(docsList: Array<any>): FormGroup {
    const formGroup = this.formBuilder.group({});
    for (const doc of docsList) {
      const arrayData =
        doc.fileName !== null && doc.applicantDocId !== null
          ? [
              {
                name: doc.fileName,
                applicantDocId: doc.applicantDocId
              }
            ]
          : null;
      formGroup.addControl(
        doc.logicalName,
        this.utilityService.strictCompare(doc.required, true)
          ? this.formBuilder.control(arrayData, Validators.required)
          : this.formBuilder.control(arrayData)
      );

      if (
        this.utilityService.strictCompare(doc.type, Constants.controls.File_upload_type_2) &&
        this.applicationStatus !== 'DocumentsUpload'
      ) {
        const ele = document.getElementsByClassName(doc.logicalName + 'Checkbox')[0];
        if (ele) {
          ele['style'].display = 'none';
        }
      }
    }
    return formGroup;
  }

  /**
   * This method will get the file path
   * @param fileName - file name
   * @param extension - file extension
   */
  getFilePath(fileName: string, extension: string): string {
    return this.commonService.imagePath + fileName + '.' + extension;
  }

  /**
   * This method will open file on new tab to see the sample
   * @param fileName - file name
   * @param extension - file extension
   * @param documentName - document name
   */
  openFileOnNewTab(fileName: string, extension: string, documentName: string): void {
    const wd = window.open(this.getFilePath(fileName, extension), '_blank');
    wd.onload = () => {
      setTimeout(() => (wd.document.title = 'Sample ' + documentName), 100);
    };
  }

  /**
   * This method will save the form and continue to the next module
   * @param moduleName - module name to be saved
   * @param form - form to be saved
   */
  async saveFormAndContinue(moduleName: string, form: FormGroup): Promise<any> {
    try {
      let emptyField = null;
      this.documentList.forEach((el: any) => {
        if (!(el.data.length > 0) && el.required === true) {
          this.form.get(el.logicalName).setErrors({ required: true });
          emptyField = true;
        }
      });

      if (!form || !form.valid || emptyField) {
        await this.scrollToInvalidForm(form);
        return;
      } else {
        if (!this.fileUploaded && this.utilityService.strictCompare(this.pageType, ROUTE_NAMES.ADDITIONAL_DOCUMENT)) {
          this.commonService.showAlertBar(this.commonService.transalte('additionalDocument.messages.errorMessages.message1'), true);
          return;
        }

        let params: object = {};
        if (this.utilityService.strictCompare(this.pageType, ROUTE_NAMES.DOCUMENT_UPLOAD)) {
          params = {
            applicationAlphId: this.sessionService.applicantAplhaId,
            stage: this.getNextModuleName(),
            // isDraft: this.commonService.checkCurrentModuleWithStatus(this.currentModuleName)
            isDraft: false // Need to reset status of application after any modifications(save & continue)
          };
        } else {
          params = {
            applicationAlphId: this.sessionService.applicantAplhaId,
            stage: 'PendingDocumentUploaded',
            loggedInUsingEmail: this.sessionService.loggedInUsingEmail,
            key: this.keyString
          };
        }
        await this.httpService
          .doPost(Constants.api.docUploadComplete, params)
          .toPromise()
          .catch((err) => this.commonService.handleErrorCloseLoader(err));

        if (this.utilityService.strictCompare(this.pageType, ROUTE_NAMES.DOCUMENT_UPLOAD)) {
          this.routeNext();
        } else {
          // NOTE: If user landed on pending document from email link redirect user to on-boarding
          // else on dashboard
          if (this.sessionService.loggedInUsingEmail && !this.sessionService.loginStatus) {
            this.commonService.routeToLogin();
          } else {
            this.commonService.routeToDashboard();
          }
        }
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will be called when user selects any file on browser side
   * @param event - file event
   * @param document - document details
   */
  fileDropped(event: Array<NgxFileDropEntry>, doc: any): void {
    try {
      if (this.currentApplicantDocId) {
        const currentDoc = this.documentList.find((x) => x?.data?.find((e) => e.applicantDocId === this.currentApplicantDocId));
        if (currentDoc?.documentId !== doc?.documentId) {
          this.currentApplicantDocId = undefined;
        }
      }

      let document: any =
        this.subDocList.find(
          (x) =>
            x.applicantDocId === this.currentApplicantDocId ||
            (x.documentId === doc.documentId && this.currentApplicantDocId === x.applicantDocId)
        ) || this.documentList.find((x) => x.documentId === doc.documentId);
      const parentDoc = this.documentList.find((x) => x.logicalName === document.logicalName);

      if (document.multiple === false && document?.data?.length > 0) {
        document = document.data[0];
      }
      if (event?.length > 1 && document.multiple === false) {
        this.form.get(document?.logicalName).markAsTouched();
        parentDoc.incorrect = false;
        parentDoc.incorrectDocCount = true;
        return;
      } else {
        parentDoc.incorrectDocCount = false;
      }
      if (this.showReplacePopup && (document?.applicantDocId || document?.data.length > 0)) {
        this.showReplacePopup = false;
        this.openDialog(this.form, event, document?.logicalName, document?.applicantDocId);
      } else {
        this.addFilesToFormControls(this.form, event, document?.logicalName, document?.applicantDocId);
      }
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
 * This method will open modal/popup
 * @param dataForModal - data to display
 */
  openCropModal(dataForModal: any, editView: any): void {
    const dialogRef = this.dialog.open(ImageCropModalComponent, { data: {dataForModal, editView} });
  }

  /**
   * onFileOver
   * @param document document
   */
  onFileLeave(document: any): void {
    const doc = document?.data.find((x) => x.documentId);
    if (document.multiple === false && doc) {
      this.showReplacePopup = true;
    }
  }

  /**
   * onFileOver
   * @param document document
   */
  onFileOver(document: any): void {
    const doc = document?.data.find((x) => x.documentId);
    if (document.multiple === false && doc) {
      this.showReplacePopup = true;
    }
  }

  /**
   * This method will open the dialog for confirmation of replace document
   * @param form - form
   * @param event - event
   * @param controlLogicalName - controlLogicalName
   * @param documentId -  documentId
   */
  openDialog(form: FormGroup, event: any, controlLogicalName: string, applicantDocId: any): void {
    try {
      const dialogConfig = new MatDialogConfig();
      dialogConfig.data = {
        dialogDisplay: 'small',
        body: 'documentUpload.pageDetails.para7',
        translateBody: true,
        rightButton: 'commonSections.buttons.button14',
        translateRightButton: true,
        leftButton: 'commonSections.buttons.button15',
        translateLeftButton: true
      };
      const dialogRef = this.dialog.open(CommonDialogBoxComponent, dialogConfig);
      dialogRef.afterClosed().subscribe((result: any) => {
        if (result) {
          this.addFilesToFormControls(form, event, controlLogicalName, applicantDocId);
        }
      });
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will preview the uploaded document
   * @param previewData - uploaded doc
   */
  public async previewDocument(previewData: any): Promise<void> {
    if (!previewData) {
      return;
    }
    this.openPreviewModal(previewData);
  }

  /**
   * This method will create the metadata of file
   * @param docListId - document list
   * @param applicantAplhaId - application id
   * @param file - file
   * @param docRecord - document record
   */
  private createFileMetadata(docListId: any, applicantAplhaId: any, file: any, docRecord: any): any {
    const data = new FormData();
    data.append('documentId', docListId);
    data.append('applicationAlphId', this.sessionService.applicantAplhaId);
    data.append('width', '300');
    data.append('height', '400');
    data.append('fileName', file.name);
    data.append(
      'statusToUpdate',
      this.utilityService.strictCompare(this.pageType, ROUTE_NAMES.DOCUMENT_UPLOAD) ? 'DocumentsUpload' : 'PendingDocumentUploaded'
    );
    if (docRecord.applicantDocId != null) {
      data.append('applicantDocId', docRecord.applicantDocId);
    }
    data.append('file', file);
    return data;
  }

  /**
   * This method will be called after selecting any file
   * This will add the selected file to the form control
   * @param form - form instance
   * @param files - files selected
   * @param controlLogicalName - control name
   * @param documentId - document
   * @param formGroupName - form group name
   */
  private async addFilesToFormControls(
    form: FormGroup,
    files: Array<NgxFileDropEntry>,
    controlLogicalName: string,
    applicantDocId: any,
    formGroupName?: string
  ): Promise<void> {
    try {
      let response;
      Promise.all([
        files.forEach(async (droppedFile, ind) => {
          if (!droppedFile.fileEntry.isFile) {
            throw new Error(ERRORS.INVALID_FILE);
          }
          const fileEntry = droppedFile.fileEntry as FileSystemFileEntry;
          fileEntry.file(async (file: File) => {
            const parentDoc = this.documentList.find((x) => x.logicalName === controlLogicalName);
            form.get(controlLogicalName).markAsTouched({ onlySelf: true });
            const docRecord =
              this.subDocList.find((doc: any) => this.utilityService.strictCompare(doc.applicantDocId, applicantDocId || '')) ||
              this.documentList.find((x) => x.logicalName === controlLogicalName);
            const validExtAndSize = this.validateFileExtensionAndSize(
              file.size,
              docRecord.fileTypes,
              docRecord.allowedMaxFileSize,
              file.name,
              docRecord.ExtensionCaseSensitive,
              docRecord.fileNameLength
            );

            parentDoc.incorrect = false;
            if (!validExtAndSize.isValidExtn || !validExtAndSize.isValidFileSize || !validExtAndSize.isValidFileName) {
              parentDoc.incorrect = true;
              return;
            }
            const previousFileArray = form.get(controlLogicalName).value;
            /** After the extn & size checking, set the temp value to solve the issue of error message */
            const tempArrayData = [
              {
                name: file.name
              }
            ];
            form.get(controlLogicalName).setValue(tempArrayData);
            /** end */

            const input: FormData = this.createFileMetadata(docRecord.documentId, this.sessionService.applicantAplhaId, file, docRecord);
            this.fileUploaded = true;
            response = await this.httpService
              .doPost(Constants.api.uploadDocument, input)
              .toPromise()
              .catch((err) => {
                this.logger.error(err);
                parentDoc.incorrect = true;
                if (previousFileArray) {
                  form.get(controlLogicalName).setValue(previousFileArray);
                } else {
                  form.get(controlLogicalName).setValue(null);
                }
                this.commonService.handleErrorCloseLoader(err);
              });

            this.updateHeaderData();

            docRecord.applicantDocId = response?.applicantDocId;

            if (!this.currentApplicantStatus) {
              docRecord.isCopied = false;
            }

            this.changeDetector.detectChanges();

            const arrayData = [
              {
                name: file.name,
                applicantDocId: response?.applicantDocId
              }
            ];

            if (formGroupName) {
              const formGrp: FormGroup = form.get(formGroupName) as FormGroup;
              formGrp.get(controlLogicalName).setValue(arrayData);
            } else {
              form.get(controlLogicalName).setValue(arrayData);
            }
            form.get(controlLogicalName).updateValueAndValidity();

            // If the checkbox is selected and the applicant replaces the arrival
            // document then the departure flight will also be replaced/copied.
            if (
              (this.utilityService.strictCompare(controlLogicalName, Constants.documentName.arrivalFlightTicket) ||
                this.utilityService.strictCompare(controlLogicalName, Constants.documentName.departureFlightTicket)) &&
              this.checkDependentDocStatus(docRecord)
            ) {
              this.copyDoc(controlLogicalName);
            }

            if (this.utilityService.strictCompare(this.pageType, ROUTE_NAMES.DOCUMENT_UPLOAD)) {
              this.hideTypeTwoCheckbox(docRecord);
            }

            if (this.fileUploaded && response) {
              this.documentList = await this.getDocList();
            }
          });
        })
      ]);
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * Its used to update the header navigation
   */
  updateHeaderData(): void {
    if (
      this.sessionService.applicationStatus &&
      !this.utilityService.strictCompare(this.sessionService.applicationStatus, 'DocumentsUpload')
    ) {
      this.commonService.updateHeaderOnDocUpdate(this.navigationUrl);
    }
  }

  /**
   * This method will check the depedent document status
   * @param doc - document record
   */
  checkDependentDocStatus(doc: any): boolean {
    const dependentDocName = this.getDependentDocName(doc);
    return this.documentList.find((docObj: DependantDocument) => this.utilityService.strictCompare(docObj.logicalName, dependentDocName))
      ?.isDocumentSame;
  }

  /**
   * This method will retrun the dependent doc
   * @param doc - document record
   */
  getDependentDocName(doc: any): string {
    const dependentDocName = this.utilityService.strictCompare(doc.logicalName, Constants.documentName.arrivalFlightTicket)
      ? Constants.documentName.departureFlightTicket
      : Constants.documentName.arrivalFlightTicket;
    return dependentDocName;
  }

  /**
   * This method will hide the checkbox for formtype type-2
   * @param docRecord - document record
   */
  hideTypeTwoCheckbox(docRecord: any): void {
    try {
      if (docRecord.type !== Constants.controls.File_upload_type_2) {
        return;
      }
      const dependentDocName = this.getDependentDocName(docRecord);

      const dependentDocRecord = this.documentList.find((doc: DependantDocument) =>
        this.utilityService.strictCompare(doc.logicalName, dependentDocName)
      );

      if (
        docRecord.applicantDocId &&
        !docRecord.isDocumentSame &&
        dependentDocRecord?.applicantDocId &&
        !dependentDocRecord.isDocumentSame
      ) {
        const ele1 = document.getElementsByClassName(docRecord.logicalName + 'Checkbox')[0];
        const ele2 = document.getElementsByClassName(dependentDocRecord.logicalName + 'Checkbox')[0];

        if (ele1) {
          ele1['style'].display = 'none';
        }
        if (ele2) {
          ele2['style'].display = 'none';
        }
      }
    } catch (error) {
      this.logger.error(error);
      throw new Error(error);
    }
  }

  /**
   * This method will open popup to preview document
   * @param previewData - document data
   */
  private async openPreviewModal(previewData: any): Promise<void> {
    try {
      const fileData = await this.httpService
        .doGet(
          Constants.api.documentBuffer,
          new HttpParams()
            .set('applicantDocId', previewData.applicantDocId)
            .set('applicationAlphId', this.sessionService.applicantAplhaId)
            .set('multiple', 'false')
        )
        .toPromise()
        .catch((error) => {
          this.logger.error(error);
          throw new Error(error);
        });
      const dataForModal = this.prepareDataForModal(fileData, fileData.type);
      this.openModal(dataForModal, fileData.type);
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will remove the file from form
   * @param form - current form
   * @param controlName - control name
   */
  removeFile(form: FormGroup, controlName: string): boolean {
    if (!form.get(controlName)) {
      return false;
    }
    const formControl: FormControl = form.get(controlName) as FormControl;
    formControl.setValue(null);
    formControl.updateValueAndValidity();
    return true;
  }

  /**
   * This method will open the file selection popup on screen
   */
  openFileSelector(): void {}

  /**
   * This method will open modal/popup
   * @param dataForModal - data to display
   * @param fileType - file type
   */
  private openModal(dataForModal: any, fileType: any): void {
    const dialogRef = this.dialog.open(PreviewUploadDocumentModalComponent, { data: dataForModal });
  }

  /**
   * This method will set data for modal to display
   * @param data - modal data
   * @param fileType - file type
   */
  private prepareDataForModal(data: any, fileType: string): object {
    try {
      const dataForModal = {
        title: 'Preview',
        category: 'preview',
        data,
        type: fileType,
        width: '100%',
        height: '400vh'
      };
      // INFO: Commented below code since ng2-file-viewer is removed
      // if (fileType === 'application/pdf') {
      // dataForModal.data = data;
      // } else { dataForModal.data = data.split(',')[1]; }
      return dataForModal;
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will validate the file extension and size as per standards
   * @param fileSize - file size
   * @param allowedExtension - allowed extension
   * @param allowedMaxSize - max size of file allowed
   * @param fileName - file name
   * @param extensionCaseSensitive - entention case sensitve true or false
   * @param fileNameLength - file name character length
   */
  private validateFileExtensionAndSize(fileSize: number, allowedExtension: string, allowedMaxSize: number,
     fileName: string, extensionCaseSensitive: boolean, fileNameLength: number): any {
    let isValidExtn = false;
    let isValidFileSize = false;
    let isValidFileName = true;
    let extension = fileName.substr(fileName.lastIndexOf('.') + 1);

    if ( !extensionCaseSensitive ) {
      extension = extension.toLowerCase();
      allowedExtension = allowedExtension.toLowerCase();
    }

    if (!!extension && allowedExtension.includes(extension) && extension !== 'jfif') {
      isValidExtn = true;
    }
    if (fileSize / 1024 <= allowedMaxSize) {
      isValidFileSize = true;
    }
    if ( fileNameLength && fileName.length > fileNameLength ) {
      isValidFileName = false;
    }
    return { isValidExtn, isValidFileSize, isValidFileName };
  }

  /**
   * This method will copy doc if the arrival and departure docs are same
   * and call the appropriate method
   * @param event - event with flag to check if checkbox clicked or not
   * @param firstFileUploaded - file uploaded first
   */
  isArrivalDepartureSameCheckboxClick(event?: any, doc?: any): void {
    // Set isCopied value based on checkbox selection
    // doc.isCopied = event?.checked;

    if (event?.checked) {
      this.copyDoc(doc?.logicalName);
    } else {
      this.removeDoc(doc?.logicalName);
    }
  }

  /**
   * This method will copy the document in arrival/departure
   * @param firstFileUploaded - file uploaded first name
   */
  copyDoc(firstFileUploaded: any): void {
    let params: any;
    switch (firstFileUploaded) {
      case Constants.documentName.arrivalFlightTicket:
        params = this.buildParams(Constants.documentName.arrivalFlightTicket, Constants.documentName.departureFlightTicket);
        break;
      case Constants.documentName.departureFlightTicket:
        params = this.buildParams(Constants.documentName.departureFlightTicket, Constants.documentName.arrivalFlightTicket);
        break;
      default:
        break;
    }
    this.hasSameDocumentForFlight(params, firstFileUploaded);
  }

  /**
   * This method will remove the copied doc in case of uncheck of checkbox
   * @param firstFileUploaded - file uploaded first
   */
  removeDoc(firstFileUploaded: any): void {
    let params;
    switch (firstFileUploaded) {
      case Constants.documentName.arrivalFlightTicket:
        params = this.deleteParams(Constants.documentName.departureFlightTicket, Constants.documentName.arrivalFlightTicket);
        break;
      case Constants.documentName.departureFlightTicket:
        params = this.deleteParams(Constants.documentName.arrivalFlightTicket, Constants.documentName.departureFlightTicket);
        break;
      default:
        break;
    }
    this.deleteSameDocumentForFlight(params, firstFileUploaded);
  }

  /**
   * This method will delete params set in case of copy doc
   * @param deleteDocName - delete document name
   * @param copiedFromDocName - copied from document name
   */
  deleteParams(deleteDocName: any, copiedFromDocName: any): any {
    try {
      return {
        applicationAlphId: this.sessionService.applicantAplhaId,
        applicantDocId: this.documentList.find((doc: DependantDocument) =>
          this.utilityService.strictCompare(doc.logicalName, deleteDocName)
        ).applicantDocId,
        copiedApplicantDocId: this.currentApplicantStatus
          ? this.documentList.find((doc: DependantDocument) => this.utilityService.strictCompare(doc.logicalName, copiedFromDocName))
              .applicantDocId
          : this.primaryDocumentList.find((docObj: any) => this.utilityService.strictCompare(docObj.logicalName, copiedFromDocName))
              .applicantDocId
      };
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will build the params while copying doc
   * @param sourceName - source id, copied from
   * @param targetName - target id, copied to
   * @param isCopiedAllowed - primary-secondary copy doc flag
   */
  buildParams(sourceName: any, targetName: any, isCopiedAllowed: boolean = false): any {
    try {
      return {
        applicationAlphId: this.sessionService.applicantAplhaId,
        applicantGroupAlphId: this.sessionService.applicantGroupAplhaId,
        documentId: this.documentList.find((doc: DependantDocument) => this.utilityService.strictCompare(doc.logicalName, targetName))
          .documentId,
        applicantDocId: isCopiedAllowed
          ? this.primaryDocumentList.find((doc: any) => this.utilityService.strictCompare(doc.logicalName, targetName)).applicantDocId
          : this.documentList.find((doc: DependantDocument) => this.utilityService.strictCompare(doc.logicalName, sourceName))
              .applicantDocId,
        isFlightCopy: isCopiedAllowed ? false : true
      };
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will be called after removing doc
   * @param params - params set
   * @param firstFileUploaded - file uploaded first
   */
  async deleteSameDocumentForFlight(params: any, firstFileUploaded: any): Promise<void> {
    await this.httpService
      .doPost(Constants.api.deleteDoc, params)
      .toPromise()
      .catch((err) => {
        this.logger.error(err);
        this.commonService.handleErrorCloseLoader(err);
      });

    switch (firstFileUploaded) {
      case Constants.documentName.arrivalFlightTicket:
        this.copyData(Constants.documentName.departureFlightTicket);
        break;
      case Constants.documentName.departureFlightTicket:
        this.copyData(Constants.documentName.arrivalFlightTicket);
        break;
      default:
        break;
    }
  }

  /**
   * This method will be called when copying document in case of same arrival and departure doc
   * @param params - params set
   * @param firstFileUploaded - file uploaded first
   */
  async hasSameDocumentForFlight(params: any, firstFileUploaded: any): Promise<void> {
    const response = await this.postCopyDocApi(Constants.api.copyDoc, params);

    if (this.utilityService.strictCompare(firstFileUploaded, Constants.documentName.departureFlightTicket)) {
      this.copyData(Constants.documentName.arrivalFlightTicket, Constants.documentName.departureFlightTicket, response);
    } else if (this.utilityService.strictCompare(firstFileUploaded, Constants.documentName.arrivalFlightTicket)) {
      this.copyData(Constants.documentName.departureFlightTicket, Constants.documentName.arrivalFlightTicket, response);
    }
  }

  /**
   * This method will be used to call post api
   * @param apiName - API name
   * @param params - params set
   */
  postCopyDocApi(apiName: string, params: any): any {
    return this.httpService
      .doPost(apiName, params)
      .toPromise()
      .catch((err) => {
        this.logger.error(err);
        this.commonService.handleErrorCloseLoader(err);
      });
  }

  /**
   * This method will copy data as per user selection in copy doc procedure
   * @param targetDocName - copied to
   * @param sourceDocName - copied from
   * @param response - response
   */
  copyData(targetDocName: any, sourceDocName?: any, response?: any): void {
    try {
      let dataSrcObject;
      const targetData = [];
      if (this.currentApplicantStatus) {
        dataSrcObject = sourceDocName ? this.form.get(sourceDocName).value : null;
      } else {
        dataSrcObject = sourceDocName
          ? this.primaryDocumentList.find((v: any) => this.utilityService.strictCompare(v.logicalName, targetDocName))
          : null;
      }
      const valueObj = dataSrcObject.data ? dataSrcObject.data : dataSrcObject;
      valueObj.forEach(element => {
        const dataTargetObject = {};
        dataTargetObject['name'] = element.fileName ? element.fileName : element.name ? element.name : null;
        dataTargetObject['applicantDocId'] = !!response ? response['applicantDocId'] : null;
        targetData.push(dataTargetObject);
      });

      if (dataSrcObject) {
        this.form.get(targetDocName).setValue(targetData);
      } else {
        this.form.get(targetDocName).setValue(null);
      }
      this.updateDocumentList(targetData, targetDocName, !this.currentApplicantStatus);
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * This method will update the document list after copying doc
   * @param dataTargetObject - data target
   * @param target - target
   * @param isCopiedAllowed - primary-secondary copy doc flag
   */
  updateDocumentList(dataTargetObject: any, target: any, isCopiedAllowed: boolean = false): void {
    const docRecord = this.documentList.find((doc: DependantDocument) => this.utilityService.strictCompare(doc.logicalName, target));
    docRecord.data = dataTargetObject.map((ele) => {
      ele.fileName = ele.name;
      ele.isDocumentSame = isCopiedAllowed ? null : ele['applicantDocId'] ? true : false;
      return ele;
    });

    this.updateHeaderData();
  }

  /**
   * Function is use to shoe/hide the checkbox based on type
   */
  showCheckBoxForTypeTwo(doc: DependantDocument): boolean {
    try {
      const dependentDocName = this.getDependentDocName(doc);

      const dependentDocRecord = this.documentList.find((obj: DependantDocument) =>
        this.utilityService.strictCompare(obj.logicalName, dependentDocName)
      );

      return !!dependentDocRecord?.applicantDocId && !dependentDocRecord?.isDocumentSame
        ? false
        : !!doc?.applicantDocId &&
            !doc?.isDocumentSame &&
            this.currentApplicantStatus &&
            this.utilityService.strictCompare(doc?.type, Constants.controls.File_upload_type_2);
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }

  /**
   * Function is use to display error messages
   */
  displayFormErrors(doc: DependantDocument): boolean {
    try {
      return (
        (this.form.get(doc?.logicalName)?.invalid || doc?.incorrect || doc?.incorrectDocCount) && this.form.get(doc?.logicalName)?.touched
      );
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }

  /**
   * Function is use to disabled the section after copy document
   */
  disabledSection(doc: DependantDocument): boolean {
    try {
      return doc?.isDocumentSame && this.utilityService.strictCompare(doc?.type, Constants.controls.File_upload_type_2);
    } catch (error) {
      this.logger.error(error);
      return false;
    }
  }

  /**
   * This method will copy doc from primary to secondary applicant
   * @param event - event with flag to check if checkbox clicked or not
   * @param doc - primary applicant document
   */
  async isCopiedAllowedCheckboxClick(event?: any, doc?: any): Promise<void> {
    doc.isCopied = event?.checked;
    if (event?.checked) {
      const params = {
        to: this.sessionService.applicantAplhaId,
        documentId: this.documentList.find((docObj) => this.utilityService.strictCompare(docObj.logicalName, doc?.logicalName)).documentId,
        applicantDocId: null
      };
      const applicationDocList = this.primaryDocumentList.find((docObj: any) =>
        this.utilityService.strictCompare(docObj.logicalName, doc?.logicalName)
      ).data.map(ele => ele.applicantDocId);

      for (const ele of applicationDocList) {
        params.applicantDocId = ele;
        const response = await this.postCopyDocApi(Constants.api.primaryCopyDoc, params);
        this.copyData(doc.logicalName, doc.logicalName, response);
      }

    } else {
      const params = this.deleteParams(doc.logicalName, doc.logicalName);
      const response = await this.postCopyDocApi(Constants.api.deleteDoc, params);
      this.copyData(doc?.logicalName);
    }
  }

  /**
   * Function is used to get the confirmation of the image remove and to remove the image if confirmed
   */
  openRemoveConfirmation(doc) {
    try {
      const dialogConfig = new MatDialogConfig();
      dialogConfig.data = {
        dialogDisplay: 'small',
        body: this.commonService.transalte('dashboard.pageDetails.para13') + doc?.fileName + ' ?',
        translateBody: true,
        rightButton: 'dashboard.buttons.button1',
        translateRightButton: true,
        leftButton: 'commonSections.buttons.button3',
        translateLeftButton: true
      };
      const dialogRef = this.dialog.open(CommonDialogBoxComponent, dialogConfig);
      this.subs.sink = dialogRef.afterClosed().subscribe((result: any) => {
        if (result) {
          this.httpService
            .doPost(Constants.api.removeDocument, { applicantDocId: doc.applicantDocId })
            .toPromise()
            .catch((err) => this.commonService.handleErrorCloseLoader(err))
            .then(async (res) => {
              this.documentList = await this.getDocList();
            });
        }
      });
    } catch (error) {
      console.log(error);
    }
  }

  /**
   * Function is used to set the current applicantDocId, to send replacable applicantDocId to backend
   */
  openReplaceFile(doc) {
    this.currentApplicantDocId = doc?.applicantDocId;
  }
}
