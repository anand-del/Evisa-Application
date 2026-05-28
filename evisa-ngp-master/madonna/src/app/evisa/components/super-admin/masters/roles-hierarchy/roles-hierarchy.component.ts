import { NestedTreeControl } from '@angular/cdk/tree';
import { Component, OnInit } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatTreeNestedDataSource } from '@angular/material/tree';
import { Router } from '@angular/router';
import { MasterService } from '@services/master.service';
import { CommonStatusResponse } from '@shared-models/roles-hierarchy-product-config';
import { EmpFormControl } from '@shared-models/user-management';
import { PermissionFilterService } from '@shared-utility/services/permission-filter.service';
import { UtilityService } from '@shared-utility/services/utility.service';
import { UnsubscribeOnDestroyAdapter } from '@subsink/unsubscribe-adapter';
import { EditTableRowComponent } from '@evisa-components/super-admin/masters/editTableRow/editTableRow.component';
import { NGXLogger } from 'ngx-logger';

/**
 * @title Tree with nested nodes
 */
@Component({
  selector: 'app-roles-hierarchy',
  templateUrl: 'roles-hierarchy.component.html',
  styleUrls: ['roles-hierarchy.component.css']
})
export class RolesHierarchyComponent extends UnsubscribeOnDestroyAdapter implements OnInit {
  treeControl: any = new NestedTreeControl((node) => node['child']);
  dataSource: any = new MatTreeNestedDataSource();
  editEnabled: boolean;
  assignSeletion: any[];
  formControls: Array<EmpFormControl> = [];
  activeChild: string;
  urlObject: object;
  hasChild: any = (_: number, node) => !!node.child && node.child.length > 0;

  constructor(
    private router: Router,
    public dialog: MatDialog,
    public utilityService: UtilityService,
    private permissionService: PermissionFilterService,
    private masterService: MasterService,
    private logger: NGXLogger
  ) {
    super();
  }
  /**
   * edit enabled
   */
  ngOnInit(): void {
    this.assignSeletion = [];
    this.getTableData();
  }
  /**
   * This method loads the role hierarchy data
   */
  getTableData(): void {
    try {
      this.dataSource.data = [];
      this.activeChild = this.utilityService.splitSliceWithoutEnd(this.router.url, '/', 3).join('/');
      this.urlObject = this.permissionService.filterApi(this.activeChild);
      this.subs.sink = this.masterService.getData(this.urlObject['apiUrl']).subscribe(
        (response: any) => {
          this.dataSource.data = response.hierarchy;
          this.formControls = response.completeControl;
          // this.setSelectionList(this.dataSource.data);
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
   * set selection list with responses
   */
  setSelectionList(dataArray: Array<any>): void {
    for (const element of dataArray) {
      if (element.access && !this.assignSeletion.some((el: any) => this.utilityService.compareValues(el, element.applicationHierarchyId))) {
        this.assignSeletion.push(element.applicationHierarchyId);
      }
      if (element.child?.length > 0) {
        this.setSelectionList(element.child);
      }
    }
  }

  /**
   * This method open a popup to allow the user to edit data
   */
  editEnable(node: any): void {
    /* var parentId;
    if (!this.isPrimaryNode(node)) {
      const ancestors = this.getAncestors(this.dataSource.data, node.name);
      parentId = ancestors[0].applicationHierarchyId;
      console.log('Check>>>', ancestors, parentId);
    } */
    const dialogRef = this.dialog.open(EditTableRowComponent, {
      width: '1000px',
      disableClose: true,
      data: { rowData: node, controls: this.formControls, dataToDisplay: 'form' }
    });
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        this.saveButtonClick(result);
      } else {
        this.cancelButtonClick();
      }
    });
  }
  /**
   * add a blank node
   */
  creatNode(node: any): void {
    /* var parentId;
    if (!this.isPrimaryNode(node)) {
      const ancestors = this.getAncestors(this.dataSource.data, node.name);
      parentId = ancestors[0].applicationHierarchyId;
      console.log('Check>>>', ancestors, parentId);
    } */
    const dialogRef = this.dialog.open(EditTableRowComponent, {
      width: '1000px',
      disableClose: true,
      data: { rowData: {}, controls: this.formControls, dataToDisplay: 'form' }
    });
    dialogRef.afterClosed().subscribe((result: any) => {
      if (result) {
        result['parentId'] = node.applicationHierarchyId;
        this.saveButtonClick(result);
      } else {
        this.cancelButtonClick();
      }
    });
  }
  /**
   * get Parent node
   */
  getAncestors(array: Array<any>, name: string): any {
    if (typeof array !== 'undefined') {
      for (const arr of array) {
        if (arr.name === name) {
          return [arr];
        }
        const a = this.getAncestors(arr.child, name);
        if (a !== null) {
          a.unshift(arr);
          return a;
        }
      }
      /* for (let i = 0; i < array.length; i++) {
        if (array[i].name === name) {
          return [array[i]];
        }
        const a = this.getAncestors(array[i].child, name);
        if (a !== null) {
          a.unshift(array[i]);
          return a;
        }
      } */
    }
    return null;
  }
  /**
   * save the data
   */
  async saveButtonClick(res: any): Promise<void> {
    // this.setSelectionList(this.dataSource.data);
    // this.dialogRef.close(this.assignSeletion);
    this.subs.sink = this.masterService.postCall(this.urlObject['apiUrl'], res).subscribe(
      (response: CommonStatusResponse) => {
        this.utilityService.onResponsesAlertBar({ status: response.data.status, statusCode: response.data.code, isError: false });
        this.getTableData();
      },
      (error) => {
        this.logger.error(error);
      }
    );
  }
  /**
   * close popup
   */
  cancelButtonClick(): void {
    // this.dialogRef.close();
  }
  /**
   * check for primary node
   */
  isPrimaryNode(node: any): boolean {
    const level = this.getLevel(this.dataSource.data, node);
    return this.utilityService.compareValues(level, 0);
  }
  /**
   * get node level
   */
  getLevel(data: unknown[], node: any): number {
    const path = data.find((branch: any) => {
      return this.treeControl.getDescendants(branch).some((n: any) => n['name'] === node.name);
    });
    return path ? this.getLevel(path['child'], node) + 1 : 0;
  }
  /**
   * set seleted node Array
   */
  selectNode(selection: boolean, node: any): void {
    if (selection) {
      this.assignSeletion.push(node.applicationHierarchyId);
    } else {
      const index = this.assignSeletion.findIndex((x: any) => this.utilityService.compareValues(x.name, node.name));
      this.assignSeletion.splice(index, 1);
    }
  }
}
