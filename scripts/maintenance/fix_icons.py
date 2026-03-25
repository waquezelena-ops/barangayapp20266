import os
import re

src_dir = r"c:\Users\emers\.gemini\antigravity\scratch\Barangay App\src"

for root, _, files in os.walk(src_dir):
    for file in files:
        if file.endswith('.tsx') or file.endswith('.ts'):
            filepath = os.path.join(root, file)
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()

            new_content = content
            
            if 'iconoir-react-native' in new_content:
                new_content = new_content.replace("'iconoir-react-native'", "'lucide-react-native'")
                new_content = new_content.replace('GraphUp as TrendingUp', 'TrendingUp')
                new_content = new_content.replace('Group as Users', 'Users')
                new_content = new_content.replace('WarningTriangle as AlertTriangle', 'AlertTriangle')
                new_content = new_content.replace('Page as FileText', 'FileText')
                new_content = new_content.replace('ShareAndroid as Share2', 'Share2')
                new_content = new_content.replace('Activity as HeartPulse', 'HeartPulse')

            def replacer_width(match):
                icon_name = match.group(1)
                width_val = match.group(2)
                # It's an icon if it's imported from lucide-react-native. To be safe, we just check if it's not a standard native component like View, Image, etc.
                if icon_name not in ['Image', 'View', 'Text', 'ScrollView', 'TouchableOpacity', 'SafeAreaView', 'BarChart', 'TextInput', 'FlatList', 'KeyboardAvoidingView', 'ActivityIndicator']:
                    return f"<{icon_name} size={{{width_val}}}"
                return match.group(0)
            
            new_content = re.sub(r'<([A-Z][a-zA-Z0-9]*)\s+width=\{([^\}]+)\}', replacer_width, new_content)
            
            def replacer_height(match):
                icon_name = match.group(1)
                if icon_name not in ['Image', 'View', 'Text', 'ScrollView', 'TouchableOpacity', 'SafeAreaView', 'BarChart', 'TextInput', 'FlatList', 'KeyboardAvoidingView', 'ActivityIndicator']:
                    # Remove height={val}
                    return match.group(1) + match.group(2)
                return match.group(0)

            # Look for <IconName ... height={XX}
            new_content = re.sub(r'(<[A-Z][a-zA-Z0-9]*\s+[^>]*?)height=\{[^\}]+\}(\s*)', replacer_height, new_content)

            if new_content != content:
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write(new_content)
                print(f"Updated {filepath}")
