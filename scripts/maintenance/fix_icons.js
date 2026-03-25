const fs = require('fs');
const path = require('path');

const srcDir = path.join('c:', 'Users', 'emers', '.gemini', 'antigravity', 'scratch', 'Barangay App', 'src');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

walkDir(srcDir, function(filePath) {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
    let content = fs.readFileSync(filePath, 'utf-8');
    let newContent = content;

    // Replace iconoir imports
    if (newContent.includes('iconoir-react-native')) {
      newContent = newContent.replace(/'iconoir-react-native'/g, "'lucide-react-native'");
      newContent = newContent.replace(/GraphUp as TrendingUp/g, 'TrendingUp');
      newContent = newContent.replace(/Group as Users/g, 'Users');
      newContent = newContent.replace(/WarningTriangle as AlertTriangle/g, 'AlertTriangle');
      newContent = newContent.replace(/Page as FileText/g, 'FileText');
      newContent = newContent.replace(/ShareAndroid as Share2/g, 'Share2');
      newContent = newContent.replace(/Activity as HeartPulse/g, 'HeartPulse');
    }

    const nonIconComponents = ['Image', 'View', 'Text', 'ScrollView', 'TouchableOpacity', 'SafeAreaView', 'BarChart', 'TextInput', 'FlatList', 'KeyboardAvoidingView', 'ActivityIndicator'];

    // Replace width={XX} -> size={XX}
    newContent = newContent.replace(/<([A-Z][a-zA-Z0-9]*)\s+[^>]*?width=\{([^\}]+)\}/g, (match, prefix) => {
      // we need to be careful not to replace things that aren't icons
      // but regex on js doesn't easily let us replace just the 'width' part if we match the whole tag
      // Let's do a simpler regex matching just `<IconName ... width={xx}` where we replace `width` with `size`
      return match;
    });

    // A better approach for width replacement:
    // Find all `<ComponentName `
    // Check if component name is not in `nonIconComponents`
    // If it's an icon, replace `width={...}` with `size={...}` and remove `height={...}`
    
    // Replace width={...} with size={...} for components that are mostly icons
    newContent = newContent.replace(/<([A-Z][a-zA-Z0-9]*)([^>]*)width=\{([^\}]+)\}([^>]*)/g, (match, compName, before, widthVal, after) => {
        if (!nonIconComponents.includes(compName)) {
            return `<${compName}${before}size={${widthVal}}${after}`;
        }
        return match;
    });

    // Remove height={...} for those components
    newContent = newContent.replace(/<([A-Z][a-zA-Z0-9]*)([^>]*)height=\{([^\}]+)\}([^>]*)/g, (match, compName, before, heightVal, after) => {
        if (!nonIconComponents.includes(compName)) {
            return `<${compName}${before}${after}`;
        }
        return match;
    });

    if (newContent !== content) {
      fs.writeFileSync(filePath, newContent, 'utf-8');
      console.log('Updated', filePath);
    }
  }
});
