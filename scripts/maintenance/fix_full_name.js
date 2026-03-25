const fs = require('fs');
const path = require('path');

const srcDir = 'c:/Users/emers/.gemini/antigravity/scratch/Barangay App/src';

function processFile(filePath) {
  let content = fs.readFileSync(filePath, 'utf8');
  let original = content;

  // DB queries
  content = content.replace(/profiles\(full_name\)/g, 'profiles(first_name, last_name)');
  content = content.replace(/profiles\(full_name,\s*mobile\)/g, 'profiles(first_name, last_name, mobile)');
  content = content.replace(/profiles\(fullName,\s*full_name,\s*mobile\)/g, 'profiles(first_name, last_name, mobile)');
  content = content.replace(/profiles\(full_name,\s*mobile_number\)/g, 'profiles(first_name, last_name, mobile_number)');

  // Rendering
  content = content.replace(/\{item\.profiles\?\.full_name\s*\|\|\s*'Resident'\}/g, "{`${item.profiles?.first_name || ''} ${item.profiles?.last_name || ''}`.trim() || 'Resident'}");
  content = content.replace(/\{item\.profiles\?\.full_name\s*\|\|\s*item\.residentid\s*\|\|\s*'Resident'\}/g, "{`${item.profiles?.first_name || ''} ${item.profiles?.last_name || ''}`.trim() || item.residentid || 'Resident'}");
  content = content.replace(/\{item\.profiles\?\.full_name\s*\|\|\s*item\.resident_id\}/g, "{`${item.profiles?.first_name || ''} ${item.profiles?.last_name || ''}`.trim() || item.resident_id}");
  content = content.replace(/\{selectedItem\?\.profiles\?\.full_name\}/g, "{`${selectedItem?.profiles?.first_name || ''} ${selectedItem?.profiles?.last_name || ''}`.trim()}");
  content = content.replace(/\{selectedItem\?\.profiles\?\.full_name\?\.charAt\(0\)\}/g, "{`${selectedItem?.profiles?.first_name || ''} ${selectedItem?.profiles?.last_name || ''}`.trim()?.charAt(0) || 'R'}");
  content = content.replace(/\{complainant\?\.full_name\s*\|\|\s*'Loading\.\.\.'\}/g, "{`${complainant?.first_name || ''} ${complainant?.last_name || ''}`.trim() || 'Loading...'}");
  content = content.replace(/\{resident\.fullName\s*\|\|\s*resident\.full_name\}/g, "{`${resident.first_name || ''} ${resident.last_name || resident.fullName || ''}`.trim()}");
  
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
