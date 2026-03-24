
import fs from 'fs';

const files = [
  'HostelApp/src/portal/student/StudentHome.tsx',
  'HostelApp/src/portal/warden/WardenHome.tsx',
  'HostelApp/src/portal/admin/AdminHome.tsx'
];

files.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');

  // Remove Recent Moves from AdminHome
  if(file.includes('AdminHome')) {
    content = content.replace(/\{(\s*)\/\* Occupancy \*\/([\s\S]*?)\{\/\* Metrics/g, (match, p1, p2) => {
       // Remove the moves section between Occupancy and Metrics
       return '{' + p1 + '/* Occupancy */' + p2 + '/* Metrics';
    });
    // Another cleanup for the moves section specifically
    content = content.replace(/<View style=\{\{ marginTop: 20 \}\}>([\s\S]*?)<\/View>(\s*)<Text style=\{styles.metricsLabel\}>METRICS OVERVIEW<\/Text>/, '<Text style={styles.metricsLabel}>METRICS OVERVIEW</Text>');
  }

  // Make Gradients 3D (Start/End points)
  content = content.replace(/<LinearGradient colors=\{BRAND\}/g, '<LinearGradient colors={BRAND} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}');
  content = content.replace(/<LinearGradient colors=\{BG\}/g, '<LinearGradient colors={BG} start={{ x: 0, y: 0 }} end={{ x: 0.5, y: 1 }}');

  fs.writeFileSync(file, content);
  console.log('Finalized 3D Design: ' + file);
});

