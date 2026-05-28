import { Component, OnInit, Input, ChangeDetectorRef, Inject } from '@angular/core';
import { Idle } from '@ng-idle/core';
import { environment } from '@environments/environment';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { BaseNonDynamicComponent } from '@components/base-non-dynamic/base-non-dynamic.component';

const setTimeout = environment.setTimeout;

@Component({
  selector: 'app-session-management',
  templateUrl: './session-management.component.html'
})
export class SessionManagementComponent extends BaseNonDynamicComponent implements OnInit {
  @Input() showCancel = false;
  timeoutCount: number;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    private dialogRef: MatDialogRef<SessionManagementComponent>,
    public idle: Idle,
    public changeRef: ChangeDetectorRef
  ) {
    super();
    this.timeoutCount = 0;
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.idle.setTimeout(setTimeout);
    this.idle.onTimeout.subscribe(() => {
      this.timeoutCount++;
      if (this.utilityService.strictCompare(this.timeoutCount, 1)) {
        this.dialogRef.close(false);
        this.idle.stop();
        this.idle.ngOnDestroy();
        this.changeRef.markForCheck();
        this.commonService.logoutAndRouteToLogin();
      }
    });
  }

  /**
   * This method will close the popup based on param received
   * @param result - boolean var
   */
  closeModal(result: boolean): void {
    if (!result) {
      this.commonService.logoutAndRouteToLogin();
    }
    this.dialogRef.close(result);
  }
}
