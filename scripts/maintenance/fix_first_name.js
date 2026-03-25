const fs = require('fs');
const path = require('path');

const srcDir = 'c:/Users/emers/.gemini/antigravity/scratch/Barangay App/src';

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // DB queries that we literally just broke
  content = content.replace(/profiles\(first_name,\s*last_name\)/g, 'profiles(fullname)');
  content = content.replace(/profiles\(first_name,\s*last_name,\s*mobile\)/g, 'profiles(fullname, mobilenumber)');
  content = content.replace(/profiles\(first_name,\s*last_name,\s*mobile_number\)/g, 'profiles(fullname, mobilenumber)');
  
  // Replace direct uses of profiles(fullName, full_name, mobile) to the true one
  content = content.replace(/profiles\(fullName,\s*full_name,\s*mobile\)/g, 'profiles(fullname, mobilenumber)');
  content = content.replace(/profiles\(full_name\)/g, 'profiles(fullname)');
  content = content.replace(/profiles\(full_name,\s*mobile\)/g, 'profiles(fullname, mobilenumber)');

  // Rendering
  content = content.replace(/\{`\$\{item\.profiles\?\.first_name \|\| ''\}\s*\$\{item\.profiles\?\.last_name \|\| ''\}`\.trim\(\)\s*\|\|\s*'Resident'\}/g, "{item.profiles?.fullname || 'Resident'}");
  content = content.replace(/\{`\$\{item\.profiles\?\.first_name \|\| ''\}\s*\$\{item\.profiles\?\.last_name \|\| ''\}`\.trim\(\)\s*\|\|\s*item\.residentid\s*\|\|\s*'Resident'\}/g, "{item.profiles?.fullname || item.residentid || 'Resident'}");
  content = content.replace(/\{`\$\{item\.profiles\?\.first_name \|\| ''\}\s*\$\{item\.profiles\?\.last_name \|\| ''\}`\.trim\(\)\s*\|\|\s*item\.resident_id\}/g, "{item.profiles?.fullname || item.resident_id}");
  content = content.replace(/\{`\$\{selectedItem\?\.profiles\?\.first_name \|\| ''\}\s*\$\{selectedItem\?\.profiles\?\.last_name \|\| ''\}`\.trim\(\)\}/g, "{selectedItem?.profiles?.fullname}");
  content = content.replace(/\{`\$\{selectedItem\?\.profiles\?\.first_name \|\| ''\}\s*\$\{selectedItem\?\.profiles\?\.last_name \|\| ''\}`\.trim\(\)\?\.charAt\(0\)\s*\|\|\s*'R'\}/g, "{selectedItem?.profiles?.fullname?.charAt(0) || 'R'}");
  content = content.replace(/\{`\$\{complainant\?\.first_name \|\| ''\}\s*\$\{complainant\?\.last_name \|\| ''\}`\.trim\(\)\s*\|\|\s*'Loading\.\.\.'\}/g, "{complainant?.fullname || 'Loading...'}");
  content = content.replace(/\{`\$\{resident\.first_name \|\| ''\}\s*\$\{resident\.last_name \|\| resident\.fullName \|\| ''\}`\.trim\(\)\}/g, "{resident?.fullname || resident?.fullName || 'Resident'}");
  
  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log(`Updated ${filePath}`);
  }
}

function traverse(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      traverse(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      processFile(fullPath);
    }
  }
}

traverse(srcDir);
console.log('Done');
