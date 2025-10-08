const Applet = imports.ui.applet;
const Main = imports.ui.main;
const PopupMenu = imports.ui.popupMenu;
const Util = imports.misc.util;
const GLib = imports.gi.GLib;
const Gio = imports.gi.Gio;
const St = imports.gi.St;
const Settings = imports.ui.settings;

class RamCleanerApplet extends Applet.IconApplet {
    constructor(metadata, orientation, panel_height, instance_id) {
        super(orientation, panel_height, instance_id);
        
        // Store metadata to get applet path
        this.metadata = metadata;
        this.appletPath = metadata.path;
        
        // Initialize settings
        this.settings = new Settings.AppletSettings(this, "ram-cleaner@ramwidget", instance_id);
        this.settings.bind("icon-name", "iconName", this.on_icon_changed);
        this.settings.bind("show-notifications", "showNotifications");
        
        this.setIcon();
        this.set_applet_tooltip("Click to clear RAM cache");
        
        // Set up the popup menu
        this.menuManager = new PopupMenu.PopupMenuManager(this);
        this.menu = new Applet.AppletPopupMenu(this, orientation);
        this.menuManager.addMenu(this.menu);
        
        // Add menu items
        let clearItem = new PopupMenu.PopupMenuItem("Clear RAM Cache");
        clearItem.connect('activate', () => this.clearRam());
        this.menu.addMenuItem(clearItem);
        
        this.menu.addMenuItem(new PopupMenu.PopupSeparatorMenuItem());
        
        let aboutItem = new PopupMenu.PopupMenuItem("About");
        aboutItem.connect('activate', () => this.showAbout());
        this.menu.addMenuItem(aboutItem);
    }
    
    setIcon() {
        // Try custom icon first (prefer smaller version for panels)
        let customIconPath = this.appletPath + "/ram-cleaner-icon-22.svg";
        let customIcon = Gio.File.new_for_path(customIconPath);
        
        if (customIcon.query_exists(null)) {
            try {
                this.set_applet_icon_path(customIconPath);
                return;
            } catch (e) {
                // Try larger version
                let largeIconPath = this.appletPath + "/ram-cleaner-icon.svg";
                let largeIcon = Gio.File.new_for_path(largeIconPath);
                if (largeIcon.query_exists(null)) {
                    try {
                        this.set_applet_icon_path(largeIconPath);
                        return;
                    } catch (e2) {
                        // Fall through to system icons
                    }
                }
            }
        }
        
        // Try user-selected icon or default system icons
        let iconNames = [this.iconName || "edit-clear", "user-trash-symbolic", "edit-clear-symbolic", "gtk-clear", "process-stop"];
        let iconSet = false;
        
        for (let iconName of iconNames) {
            try {
                this.set_applet_icon_name(iconName);
                iconSet = true;
                break;
            } catch (e) {
                continue;
            }
        }
        
        // Fallback to system icon if none work
        if (!iconSet) {
            this.set_applet_icon_name("applications-system");
        }
    }
    
    on_icon_changed() {
        this.setIcon();
    }
    
    on_applet_clicked(event) {
        this.clearRam();
    }
    
    on_applet_middle_clicked(event) {
        this.menu.toggle();
    }
    
    clearRam() {
        try {
            // Get the path to the passwordless clearRamWidget script
            let scriptPath = this.appletPath + "/clearRamWidget-passwordless";
            
            // Check if script exists
            let file = Gio.File.new_for_path(scriptPath);
            if (!file.query_exists(null)) {
                Main.notifyError("RAM Cleaner", "Script not found at: " + scriptPath + "\nPlease ensure all files are in the same directory.");
                return;
            }
            
            // Make sure script is executable
            try {
                Util.spawn(['chmod', '+x', scriptPath]);
            } catch (chmodError) {
                // chmod might fail in sandboxed environments, but that's OK
            }
            
            // Execute the script directly (no pkexec needed)
            let command = [scriptPath];
            
            // Execute the command
            Util.spawn(command);
            
        } catch (e) {
            global.logError("RAM Cleaner error: " + e.toString());
            Main.notifyError("RAM Cleaner", "Error executing command: " + e.toString() + "\nThis may be due to running in a sandboxed environment.");
        }
    }
    
    showAbout() {
        Main.notify("RAM Cleaner v1.0", "Clear RAM cache with a single click\\nAuthor: RAMWidget");
    }
}

function main(metadata, orientation, panel_height, instance_id) {
    return new RamCleanerApplet(metadata, orientation, panel_height, instance_id);
}
