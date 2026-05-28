import { Component, OnInit, Input, ChangeDetectorRef, Inject } from '@angular/core';
import { Router } from '@angular/router';
import { Idle } from '@ng-idle/core';
import { environment } from '@environments/environment';
import { MasterService } from '@services/master.service';
import { MatDialogRef, MAT_DIALOG_DATA, MatDialog } from '@angular/material/dialog';
import { UtilityService } from '@shared-utility/services/utility.service';
const setTimeout = environment.setTimeout;

@Component({
  selector: 'app-session-management',
  templateUrl: './session-management.component.html'
})
export class SessionManagementComponent implements OnInit {
  @Input() showCancel: boolean;
  timeoutCount: number;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    public dialog: MatDialog,
    private dialogRef: MatDialogRef<SessionManagementComponent>,
    public idle: Idle,
    public changeRef: ChangeDetectorRef,
    public router: Router,
    private masterService: MasterService,
    private utilityService: UtilityService
  ) {
    this.showCancel = false;
    this.timeoutCount = 0;
  }

  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.idle.setTimeout(setTimeout);
    this.idle.onTimeout.subscribe(() => {
      this.timeoutCount++;
      if (this.utilityService.compareValues(this.timeoutCount, 1)) {
        this.dialogRef.close(false);
        this.idle.stop();
        this.idle.ngOnDestroy();
        this.changeRef.markForCheck();
        this.masterService.logout();
      }
    });
  }

  /**
   * This method will close the popup based on param received
   * @param result - boolean var
   */
  closeModal(result): void {
    if (!result) {
      this.masterService.logout();
    }
    this.dialogRef.close(result);
  }
}
