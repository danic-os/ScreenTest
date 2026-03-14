const fs = require('fs');
const path = require('path');

// When triggered by npm postinstall, process.env.INIT_CWD is the root of the app.
// Fallback path steps up out of scripts/ -> your-plugin/ -> node_modules/ -> app-root/
const projectRoot = process.env.INIT_CWD || path.join(__dirname, '..', '..', '..');
console.log('PROJECT ROOT IS ' + projectRoot);
const appDelegatePath = path.join(projectRoot, 'ios', 'App', 'App', 'AppDelegate.swift');

if (!fs.existsSync(appDelegatePath)) {
    console.warn("⚠️ AppDelegate.swift not found at: " + appDelegatePath + ". Skipping modification.");
    process.exit(0);
}

let content = fs.readFileSync(appDelegatePath, 'utf8');

// 1. Inject the Import safely
const importStatement = "import CapawesomeCapacitorScreenOrientation";
if (!content.includes(importStatement)) {
    content = content.replace(/(import UIKit\n)/, `$1${importStatement}\n`);
}

// 2. Inject the Function safely
const functionStatement = `
    func application(_ application: UIApplication, supportedInterfaceOrientationsFor window: UIWindow?) -> UIInterfaceOrientationMask {
        return ScreenOrientation.getSupportedInterfaceOrientations()
    }
`;

if (!content.includes("supportedInterfaceOrientationsFor window")) {
    // Insert right before the last closing brace of the file
    content = content.replace(/}\s*$/, `${functionStatement}\n}`);
}

fs.writeFileSync(appDelegatePath, content, 'utf8');
console.log("✅ Successfully updated AppDelegate.swift for CapGo ScreenOrientation.");