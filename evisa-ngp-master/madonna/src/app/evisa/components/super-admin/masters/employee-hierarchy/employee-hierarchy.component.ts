import { NestedTreeControl } from '@angular/cdk/tree';
import { Component, Inject, OnInit } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { MatTreeNestedDataSource } from '@angular/material/tree';
import { UtilityService } from '@shared-utility/services/utility.service';

/**
 * @title Tree with nested nodes
 */
@Component({
  selector: 'app-employee-hierarchy',
  templateUrl: 'employee-hierarchy.component.html',
  styleUrls: ['employee-hierarchy.component.css']
})
export class EmployeeHierarchyComponent implements OnInit {
  treeControl = new NestedTreeControl((node) => node['child']);
  dataSource = new MatTreeNestedDataSource();
  editEnabled: boolean;
  assignSeletion: Array<object> = [];
  type: string;
  hasChild: any = (_: number, node) => !!node.child && node.child.length > 0;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data,
    public dialogRef: MatDialogRef<EmployeeHierarchyComponent>,
    public utilityService: UtilityService
  ) {
    this.dataSource.data = data.rowData;
    this.type = data.type;
  }
  /**
   * Initialize the component
   */
  ngOnInit(): void {
    this.assignSeletion = [];
    this.setSelectionList(this.dataSource.data);
  }
  /**
   * set selection list with responses
   */
  setSelectionList(dataArray: Array<any>): void {
    for (const element of dataArray) {
      switch (this.type) {
        case 'role': {
          if (
            !element.access &&
            !this.assignSeletion.some((el: any) => this.utilityService.compareValues(el, element.applicationHierarchyId))
          ) {
            this.assignSeletion.push(element.applicationHierarchyId);
          }
          break;
        }
        case 'status': {
          if (element.access && !this.assignSeletion.some((el: any) => this.utilityService.compareValues(el.statusId, element.statusId))) {
            if (element.statusId) {
              this.assignSeletion.push({ statusId: element.statusId, tabName: element.tabName });
            }
          }
          break;
        }
      }
      if (element.child?.length > 0) {
        this.setSelectionList(element.child);
      }
    }
  }

  /**
   * set editEnabled to true
   */
  editEnable(): void {
    this.editEnabled = true;
  }
  /**
   * save data
   */
  async saveButtonClick(): Promise<void> {
    this.setSelectionList(this.dataSource.data);
    this.dialogRef.close(this.assignSeletion);
  }
  /**
   * close popup
   */
  cancelButtonClick(): void {
    this.dialogRef.close();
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
      return this.treeControl.getDescendants(branch).some((n) => n['name'] === node.name);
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
