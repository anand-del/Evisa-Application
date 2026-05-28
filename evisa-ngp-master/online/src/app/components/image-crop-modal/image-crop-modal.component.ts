import { Component, Inject, OnInit, VERSION, ViewChild, ElementRef } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import { BaseNonDynamicComponent } from '@components/base-non-dynamic/base-non-dynamic.component';
import { ImageCroppedEvent } from 'ngx-image-cropper';
import { Constants, ERRORS, STORAGE_KEYS, ROUTE_NAMES, DASHBOAR_TAB_KEYS } from '@models/constants';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { filter, take } from 'rxjs/operators';
import { ApplicantInfo, ApplicationData, ApplicationsList, Module } from '@models/common';
import { HttpParams } from '@angular/common/http';
import { FormControl } from '@angular/forms';

@Component({
  selector: 'app-image-crop-modal',
  templateUrl: './image-crop-modal.component.html',
  styleUrls: ['./image-crop-modal.component.css']
})
export class ImageCropModalComponent extends BaseNonDynamicComponent {

  currentApplications: Array<ApplicationsList> = [];

  @ViewChild('myInput')
  myInputVariable!: ElementRef;

  title = 'imageCropperTool';
  name = "Angular " + VERSION.major;
  imgChangeEvt: any = "";
  cropImgPreview: any = "";
  base64Image: any;
  titleShow: boolean = false;
  fileUploaded: boolean;
  pageType: string;
  navigationUrl: string = null;
  documentId: any;
  file: any = "";
  fileName: any = "";
  service: any;
  currency: any;
  documentName: any = "";
  applicantDocId: any = "";
  apiCounter: number;
  editView: any;
  currentApplicantDocId: string = undefined;
  statusOnTabChanged: string = DASHBOAR_TAB_KEYS[0];
  applicationStatus: Array<string> = DASHBOAR_TAB_KEYS;
  selected: any = new FormControl(0);
  storageData: any = STORAGE_KEYS;

  constructor(@Inject(MAT_DIALOG_DATA) public data: any, 
  private domSanitizer: DomSanitizer, private dialogRef: MatDialogRef<ImageCropModalComponent>,
  private routerService: Router,
  private activatedRoute: ActivatedRoute) {
    super();
    this.apiCounter = 0;
    this.subs.sink = this.routerService.events.pipe(filter((event: any) => event instanceof NavigationEnd)).subscribe((e: any) => {
      this.navigationUrl = e['url'];
      // set the page type based on route name
      this.pageType = ROUTE_NAMES.DOCUMENT_UPLOAD; // for document upload
    })
    this.service = data.service;
    this.currency = data.currency;
  }

  get sanitizedContent(): any {
    return this.domSanitizer.bypassSecurityTrustResourceUrl(this.data?.data);
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.documentId = this.data.dataForModal.documentId;
    this.documentName = this.data.dataForModal.displayName;
    this.applicantDocId = this.data.dataForModal.data[0].applicantDocId;
    this.editView = this.data.editView;
  }

  /**
   * On file select
   */
  onFileChange(event: any): void {
    this.imgChangeEvt = event;
    this.fileName = event.target.files[0].name;
    // this.file = event.target.files[0];
  }

  /**
   * Crop the image
   */
  imageCropped(e: ImageCroppedEvent){
    this.cropImgPreview = e.base64
    //convert base64 url to image
    this.file = this.dataURLtoFile(this.cropImgPreview, this.fileName);
  }

  /**
   * base64 convert into image
   */
  dataURLtoFile(dataurl: any, filename: any) {
    var arr = dataurl.split(','),
        mime = arr[0].match(/:(.*?);/)[1],
        bstr = atob(arr[1]), 
        n = bstr.length, 
        u8arr = new Uint8Array(n);
        
    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    
    return new File([u8arr], filename, {type:mime});
  }

  /**
   * Display cropper tool
   */
  imageLoaded() {
    // display cropper tool
  }

  /**
   * Init cropper
   */
  initCropper() {
    // init cropper
  }

  /**
   * Error msg
   */
  loadImageFailed() {
    // error msg
  }

  /**
   * This method will be called when user selects any file on browser side
   * @param event - file event
   * @param document - document details
   */
  async upload(): Promise<void> {
    try {
      const input: FormData = this.createFileMetadata(this.documentId, this.sessionService.applicantAplhaId, this.file, this.data);
      this.fileUploaded = true;
      const response = await this.httpService
        .doPost(Constants.api.uploadDocument, input)
        .toPromise()
        .catch((err) => {
          this.logger.error(err);
          this.commonService.handleErrorCloseLoader(err);
        });
      this.onClickClose();
    } catch (error) {
      this.logger.error(error);
    }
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
    data.append('statusToUpdate','DocumentsUpload');
    // data.append(
    //   'statusToUpdate',
    //   this.utilityService.strictCompare(this.pageType, ROUTE_NAMES.DOCUMENT_UPLOAD) ? 'DocumentsUpload' : 'PendingDocumentUploaded'
    // );
    if(this.editView){
      if (docRecord.dataForModal.data[0].applicantDocId != null) {
        data.append('applicantDocId', docRecord.dataForModal.data[0].applicantDocId);
      }
    }
    data.append('file', file);
    return data;
  }

  /**
   * This method will add the service and pass data to parent component
   */
  onClickClose(): void {
    this.dialogRef.close(this.service);
    this.initApplicationsCall('InProgress');
  }

  /**
   * init Applications Call
   * @param status - status
   */
  async initApplicationsCall(status: string): Promise<any> {
    try {
      this.currentApplications = [];
      const data = await this.httpService
        .doGet(Constants.api.getApplications, new HttpParams().set('requestType', status))
        .toPromise()
        .catch((error) => {
          this.logger.error(error);
          throw new Error(error);
        });

        let applicant = data[0].applicantsList[0];
        let aStatus = status;
        let applicantGroupAlphId = data[0].applicantGroupAlphId;
        let applicationAlphId = data[0].applicantsList[0].applicationAlphId;
        let visaCategoryId = data[0].applicantsList[0].visaCategoryId ;
        let visaTypeId = data[0].applicantsList[0].visaTypeId;
        let routeId = data[0].applicantsList[0].routeId; 

        this.redirect(
          applicant,
          applicant.statusName,
          applicant.applicantGroupAlphId,
          applicant.applicationAlphId,
          applicant.visaCategoryId,
          applicant.visaTypeId,
          applicant.routeId
        )
      } catch (error) {
        this.logger.error(error);
      }
  }

  /**
   * This method will redirect the user to specific status page from dashboard
   * @param applicant - current applicant details
   * @param status - current status of application
   * @param applicantGroupAlphId - application group alpha id
   * @param applicationAlphId - application id
   * @param visaCategoryId - visa category id
   * @param visaTypeId - visa type id
   * @param routeId - route id
   */
  async redirect(
    applicant: any,
    status: string,
    applicantGroupAlphId: string,
    applicationAlphId: string,
    visaCategoryId: number,
    visaTypeId: number,
    routeId: number
  ): Promise<any> {
    try {
      const fullSchema = this.sessionService.getFullApplicationSchema();
      if (!fullSchema) {
        return;
      }
      const domainFilteredSchema = await this.coreCommonService.moduleAccessibilityFilter(fullSchema);
      const filteredModules = domainFilteredSchema['modules'].filter((mod: Module) => {
        if (applicant.flowSequence.indexOf(mod.logicalName) > -1) {
          return mod;
        }
      });
      domainFilteredSchema.modules = filteredModules;

      this.coreSessionService.saveApplicationSchemaInBrowser(domainFilteredSchema);

      await this.commonService.setSessionValues(applicantGroupAlphId, applicationAlphId, visaCategoryId, visaTypeId, routeId);
      // INFO: If want to display left panel when clicked on continue from dashboard
      this.commonService.updateLeftPanel({ applicationAlphId });
      await this.getApplicants();
      if (applicant?.route) {
        this.sessionService.setStorageValue(STORAGE_KEYS.routeName, applicant.route);
      }
      this.commonService.redirect(status, applicantGroupAlphId, applicationAlphId, visaCategoryId, visaTypeId, routeId);
      this.getValidationValues();
    } catch (error) {
      this.logger.error(error);
    }
  }
    
}