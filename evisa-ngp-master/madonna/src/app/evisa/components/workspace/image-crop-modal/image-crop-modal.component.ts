import { Component, Inject, OnInit, Input, Output, VERSION, ViewChild, ElementRef, EventEmitter } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DomSanitizer } from '@angular/platform-browser';
import { ImageCroppedEvent } from 'ngx-image-cropper';
import { NavigationEnd, Router, ActivatedRoute } from '@angular/router';
import { filter, take } from 'rxjs/operators';
import { HttpParams } from '@angular/common/http';
import { FormControl } from '@angular/forms';
import { NGXLogger } from 'ngx-logger';
import { UtilityService } from '@shared-utility/services/utility.service';
import { AppConstants } from '@shared-models/constants';
import { MasterService } from '@services/master.service';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { DocumentSummary } from '@shared-models/application-details';
import { MatDialog, MatDialogConfig } from '@angular/material/dialog';
import { ApplicationLevelCommonServices } from '@services/applicationlevelcommon.service';
import { ConfirmDialogComponent } from '@shared-component/confirm-dialog/confirm-dialog.component';
import { UploadDocumentListComponent } from '@evisa-components/workspace/upload-document-list/upload-document-list.component';
import { ApplicationDetailsComponent } from '../application-details/application-details.component';

@Component({
  selector: 'app-image-crop-modal',
  templateUrl: './image-crop-modal.component.html',
  styleUrls: ['./image-crop-modal.component.css']
})
export class ImageCropModalComponent extends UnsubscribeOnDestroyAdapter{

  @ViewChild('myInput')
  myInputVariable!: ElementRef;

  private photoData: string;
  @Output() emitService = new EventEmitter();

  @ViewChild('fileInput1') fileInput1: ElementRef;
  currentUploadMode: string;
  selectedDocumentData: any;
  applicationAlphId: string;
  constant = AppConstants;
  applicationStatus: string;
  selectedFile: any = {};
  allDocuments: Array<DocumentSummary> = [];
  filteredDocuments: Array<DocumentSummary> = [];
  documentFilteredTypeArray: Array<any> = [];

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
  selected: any = new FormControl(0);

  constructor(@Inject(MAT_DIALOG_DATA) public data: any, 
  private domSanitizer: DomSanitizer, private dialogRef: MatDialogRef<ImageCropModalComponent>,
  private routerService: Router,  private logger: NGXLogger, public utilityService: UtilityService, private masterService: MasterService,
  private activatedRoute: ActivatedRoute, private commonService: ApplicationLevelCommonServices, private dialog: MatDialog,) {
    super();
    this.apiCounter = 0;
    // this.subs.sink = this.routerService.events.pipe(filter((event: any) => event instanceof NavigationEnd)).subscribe((e: any) => {
    //   this.navigationUrl = e['url'];
    //   // set the page type based on route name
    //   this.pageType = ROUTE_NAMES.DOCUMENT_UPLOAD; // for document upload
    // })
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
    this.documentId = this.data.dataForModal.documentListId;
    this.documentName = this.data.dataForModal.documentName;
    this.applicantDocId = this.data.dataForModal.applicantDocId;
    this.applicationAlphId = this.data.applicationAlphId;
    this.applicationStatus = this.data.applicationStatus;
    this.selectedFile = this.data.selectedFile;
  }

  /**
   * On file select
   */
  onFileChange(event: any): void {
    this.imgChangeEvt = event;
    this.fileName = event.target.files[0].name;
    this.file = event.target.files[0];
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

  upload() {
    if (this.data.applicantDocId && this.data.multiple === true) {
      let dialogRef;
      const actionEmitter = new EventEmitter();
      actionEmitter.subscribe((obj) => {
        const type = obj?.type;
        this.currentUploadMode = type;
        if (type === 'replace') {
          dialogRef.close();
          this.selectedFile = obj?.document;
          this.fileInput1.nativeElement.click();
        } else if (type === 'remove') {
          const dialogConfig = new MatDialogConfig();
          dialogConfig.data = {
            dialogDisplay: 'small',
            body: this.commonService.transalte('workSpace.messages.confirmMessages.message1') + this.data.dataForModal.fileName + ' ?',
            translateBody: true,
            rightButton: 'workSpace.buttons.button4',
            translateRightButton: true,
            leftButton: 'workSpace.buttons.button3'
          };
          const confirmRef = this.dialog.open(ConfirmDialogComponent, dialogConfig);
          confirmRef.afterClosed().subscribe((result: any) => {
            if (result) {
              this.RemoveDocument(obj?.document || {});
            }
            dialogRef.close();
          });
        }
        this.currentUploadMode = '';
      });
      dialogRef = this.dialog.open(UploadDocumentListComponent, {
        width: '1000px',
        disableClose: true,
        data: { title: this.data?.documentName, documentList: this.data?.data, actionEmitter }
      });
    } else {
      this.confirmFileSelect()
    }
  }

  /**
   * Function to be called after file upload.
   */
  async confirmFileSelect(): Promise<void> {
    await this.uploadReplaceDoc(this.file)
      
    this.currentUploadMode = '';
    setTimeout(() => {
      this.getApplicantDocumentsSummary();
      this.getDocument(this.data);
    }, 1000);
  }

  /**
 * This method will upload/replace document for selected type in doc list dropdown
 */
  uploadReplaceDoc(file: any): Promise<any> {
    return new Promise((resolve, reject) => {
      try {
        const validExtAndSize = this.utilityService.validateFileExtensionAndSize(
          file.size,
          this.data.dataForModal.fileTypes,
          this.data.dataForModal.allowedMaxFileSize,
          file.name,
          this.data.dataForModal.fileNameLength
        );

        if (validExtAndSize.isValidEx && validExtAndSize.isValidFs && validExtAndSize.isValidName) {
          const input = new FormData();
          input.append('documentListId', this.data.dataForModal.documentListId);
          input.append('applicationAlphId', this.applicationAlphId);
          input.append('width', '300');
          input.append('height', '400');
          input.append('fileName', file.name);
          input.append(
            'statusToUpdate',
            this.utilityService.compareValues(this.applicationStatus, this.constant.VFS_HOLD) ? 'DocumentsUpload' : ''
          );
          input.append('originalFileName', this.data.dataForModal.fileName ? this.data.dataForModal.fileName : file.name);
          input.append('mimeType', file.type);
          input.append('oldapplicantDocId', this.applicantDocId || null);
          input.append('document', file);
          this.subs.sink = this.masterService.postCall(AppConstants.API_URL.documentUpload, input).subscribe(
            (response: any) => {
              this.selectedFile = {};
              if (response && !this.utilityService.compareValues(response.length, 0)) {
                this.utilityService.onResponsesAlertBar({ status: response.data.status, statusCode: response.data.code, isError: false });
                // this.assignApplication();
                this.data.applicantDocId = response.applicantDocId;
                this.allDocuments.filter((doc: DocumentSummary) => {
                  if (this.utilityService.compareValues(doc?.documentListId, this.data.dataForModal.documentListId)) {
                    doc.applicantDocId = response.applicantDocId;
                    doc.documentName = this.data.dataForModal.documentName;
                    doc.fileName = file.name;
                  }
                });
              }
              this.onClickClose();
              resolve(true);
            },
            (error) => {
              reject(false);
            }
          );
        } else {
          this.utilityService.translationService('applicationDetails.messages.errorMessages.message1', 'error', {
            docSize: this.data.allowedMaxFileSize,
            docType: this.data.fileTypes
          });
        }
      } catch (error) {
        this.logger.error(error);
      }
    });
  }

  /**
 * This method will fetch the document list summary
 */
  getApplicantDocumentsSummary(): void {
    try {
      const apiURL = AppConstants.API_URL.documents + this.applicationAlphId + AppConstants.API_URL.summary;

      const documentObj = {
        mandatory: [],
        optional: []
      };

      this.subs.sink = this.masterService.getData(apiURL).subscribe(
        (data: Array<DocumentSummary>) => {
          if (data) {
            this.allDocuments = data;
            this.filteredDocuments = data;
            documentObj.mandatory = data
              .filter((doc: DocumentSummary) => doc.isMandatory)
              .map((docObj: DocumentSummary) => ({ ...docObj, dockeyName: 'Mandatory Documents' }));
            documentObj.optional = data
              .filter((doc: DocumentSummary) => !doc.isMandatory)
              .map((docObj: DocumentSummary) => ({ ...docObj, dockeyName: 'Optional Documents' }));
            this.documentFilteredTypeArray = [];
            this.documentFilteredTypeArray.push(documentObj);
            if (this.allDocuments.length > 0) {
              this.data.dataForModal = this.allDocuments[0];
              this.getDocument(this.data.dataForModal);
            }
          }
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
 * This method will fetch document of specific type
 */
  getDocument(data: any): void {
    try {
      const dataToSend = {
        applicationAlphId: this.applicationAlphId,
        multiple: data.multiple
      };

      this.selectedDocumentData = null;
      const apiURL = AppConstants.API_URL.documents + data.applicantDocId;

      this.subs.sink = this.masterService.getFile(apiURL, dataToSend).subscribe(
        (data: object) => {
          if (data) {
            this.selectedDocumentData = data;
            const photographDataToSend = {
              selectedDocumentData: this.selectedDocumentData,
              selectedDocument: this.data.dataForModal
            };
            this.emitService.next(photographDataToSend)
          }
        },
        (error) => {
          this.logger.error(error);
        }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
   * this method call display evisa pdf file
   */
  displayEvisaPdf(): void {
    try {
        const apiURL = AppConstants.API_URL.getEvisaDocument + this.applicationAlphId;
        this.subs.sink = this.masterService.getFile(apiURL).subscribe(
          (response: any) => {
            if (response) {
              this.data.dataForModal = {
                documentName : 'EVISA PDF'
              };
              this.allDocuments = [this.data.dataForModal];
              this.selectedDocumentData = response;
            }
          },
          (error) => {
            this.logger.error(error);
          }
      );
    } catch (error) {
      this.logger.error(error);
    }
  }

  /**
 * This method will add the service and pass data to parent component
 */
  onClickClose(): void {
    this.dialogRef.close(this.service);
  }

  /**
 * To Remove the existing document
 */
  RemoveDocument(doc): void {
    this.masterService.postCall(AppConstants.API_URL.removeDocument, { applicantDocId: doc.applicantDocId }).subscribe((data: any) => {
      this.getApplicantDocumentsSummary();
      this.getDocument(this.data.dataForModal);
    });
  }
}