import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

@Component({
  selector: 'app-error-page',
  templateUrl: './dailog-page.component.html',
  styleUrls: ['./dailog-page.component.css']
})
export class DailogComponent implements OnInit {

  constructor(public dialogRef: MatDialogRef<DailogComponent>, @Inject(MAT_DIALOG_DATA) public data: any) { }

  ngOnInit(): void {
  }

  onOkClick(): void {
    console.info("okay clicked!")
    this.dialogRef.close(true);
  }
  onCloseClick() {
    console.info("cancel clicked!")
    this.dialogRef.close(false);
  }

}
