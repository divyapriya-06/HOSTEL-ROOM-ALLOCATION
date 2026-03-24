
import fs from 'fs';

const files = [
  'HostelApp/src/portal/auth/LoginPage.tsx',
  'HostelApp/src/portal/student/StudentHome.tsx',
  'HostelApp/src/portal/warden/WardenHome.tsx',
  'HostelApp/src/portal/admin/AdminHome.tsx'
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');

  // Set Modern Spacing
  content = content.replace(/paddingTop: 30, paddingBottom: 10/g, 'paddingTop: 55, paddingBottom: 10');
  content = content.replace(/paddingHorizontal: 26, paddingTop: 30/g, 'paddingHorizontal: 26, paddingTop: 50');
  if(file.includes('LoginPage')) {
     content = content.replace(/paddingTop: 20,/g, 'paddingTop: 55,');
  }

  // Set Compact Sizes (Premium Look)
  content = content.replace(/fontSize: 22/g, 'fontSize: 20');
  content = content.replace(/fontSize: 18/g, 'fontSize: 16');
  content = content.replace(/paddingHorizontal: 20/g, 'paddingHorizontal: 16');
  content = content.replace(/paddingVertical: 16/g, 'paddingVertical: 12');
  content = content.replace(/borderRadius: 24/g, 'borderRadius: 18');
  content = content.replace(/borderRadius: 20/g, 'borderRadius: 15');

  fs.writeFileSync(file, content);
  console.log('Finalized UI: ' + file);
});

