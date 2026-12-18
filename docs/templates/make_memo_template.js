const fs=require('fs');
const {Document,Packer,Paragraph,TextRun,ImageRun,AlignmentType,TabStopType}=require('docx') /* run: NODE_PATH=$(npm root -g) node make_memo_template.js */;
const F='Bookman Old Style', SZ=24;
const r=(t,o={})=>new TextRun({text:t,font:F,size:SZ,color:'000000',...o});
const P=(children,o={})=>new Paragraph({children,spacing:{after:0,line:360},alignment:AlignmentType.JUSTIFIED,...o});
const logo=fs.readFileSync('/home/user/old-panteka-digital/docs/templates/nbte-logo-black.jpg');
const doc=new Document({styles:{default:{document:{run:{font:F,size:SZ}}}},sections:[{
 properties:{page:{size:{width:12240,height:15840},margin:{top:709,right:1440,bottom:568,left:1440}}},
 children:[
  new Paragraph({children:[new ImageRun({data:logo,type:'jpg',transformation:{width:95,height:99}})],alignment:AlignmentType.CENTER,spacing:{after:0}}),
  P([],{alignment:AlignmentType.CENTER}),
  P([r('NATIONAL BOARD FOR TECHNICAL EDUCATION, KADUNA',{bold:true})],{alignment:AlignmentType.CENTER}),
  P([r('INTERNAL MEMO',{bold:true})],{alignment:AlignmentType.CENTER}),
  P([r('FROM:',{bold:true}),r(' [Director, Department]'),r('\tTO:',{bold:true}),r(' The Executive Secretary')],{alignment:AlignmentType.LEFT,tabStops:[{type:TabStopType.LEFT,position:5760}]}),
  P([r('\tDATE:',{bold:true}),r(' [Date]')],{alignment:AlignmentType.LEFT,tabStops:[{type:TabStopType.LEFT,position:5760}]}),
  P([]),
  P([r('Subject: [Subject of the Memo in Title Case]',{bold:true})]),
  P([]),
  P([r('I wish to bring to the attention of the Executive Secretary [purpose of the memo].')]),
  P([r('[Background paragraph: what happened, when, who was involved.]')]),
  P([r('[Key points, one paragraph each. Put important names, organisations and deadlines in bold.]')]),
  P([r('[Name, Organisation]',{bold:true})]),
  P([r('In view of the above, [recommendation or request, e.g. the Executive Secretary may wish to approve ...].')]),
  P([r('Attached herewith for the kind information of the Executive Secretary is [attachment], for further reference and necessary directives.')]),
  P([r('Your kind attention and further directives are highly appreciated.')]),
  P([]),P([]),P([]),
  new Paragraph({children:[r('[Name of Signatory]',{bold:true})],spacing:{after:0}}),
  new Paragraph({children:[r('[Designation]')],spacing:{after:0}}),
  new Paragraph({children:[r('[Department]')],spacing:{after:0}}),
 ]}]});
Packer.toBuffer(doc).then(b=>{fs.writeFileSync('/home/user/old-panteka-digital/docs/templates/NBTE_Internal_Memo_Template.docx',b);console.log('ok')});
