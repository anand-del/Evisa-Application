// import { TestBed } from '@angular/core/testing';
// import { DomSanitizer } from '@angular/platform-browser';
// import { LinkifyPipe } from './linkify.pipe';

// describe('LinkifyPipe', () => {
//   let pipe: LinkifyPipe;

//   beforeEach(() => {
//     const domSanitizerStub = () => ({ bypassSecurityTrustHtml: (arg) => ({}) });
//     TestBed.configureTestingModule({
//       providers: [LinkifyPipe, { provide: DomSanitizer, useFactory: domSanitizerStub }]
//     });
//     pipe = TestBed.inject(LinkifyPipe);
//   });

//   it('can load instance', () => {
//     expect(pipe).toBeTruthy();
//   });

//   it('transforms X to Y', () => {
//     const value: any = 'X';
//     // const args: string[] = [];
//     // expect(pipe.transform(value, args)).toEqual('Y');
//     const args = '';
//     const args1 = '';
//     expect(pipe.transform(value, args, args1)).toEqual('Y');
//   });
// });
