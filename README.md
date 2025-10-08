# RAM Cleaner Applet for Linux Mint

A simple Cinnamon applet that allows you to clear RAM cache with a single click from the panel.

## Features

- Single-click RAM cache clearing using `echo 1 | sudo tee /proc/sys/vm/drop_caches`
- Desktop notifications for feedback
- Right-click menu with additional options
- Secure authentication using polkit (GUI sudo prompt)
- Easy installation and removal

## Files

- `clearRamWidget` - Main script that clears RAM cache
- `applet.js` - Cinnamon applet main code
- `metadata.json` - Applet metadata
- `settings-schema.json` - Applet settings configuration
- `org.ramwidget.clear-ram.policy` - Polkit policy for secure execution
- `install.sh` - Installation script
- `README.md` - This file

## Installation

1. Open terminal in the RAMWidget directory
2. Run the installation script:
   ```bash
   ./install.sh
   ```
3. Choose whether you want passwordless operation (recommended for convenience)
4. Enter your password when prompted (for initial setup)
5. Cinnamon will restart automatically

## Passwordless Operation

The applet can be configured to work without password prompts by:
1. Running `./setup-passwordless.sh` (or choosing 'y' during installation)
2. This creates a secure sudoers rule allowing only the specific RAM clearing command
3. Uses the `clearRamWidget-passwordless` script for instant operation

**Security Note**: This only allows the specific `tee /proc/sys/vm/drop_caches` command without a password, maintaining system security.

## Adding to Panel

After installation:

1. Right-click on your panel
2. Select "Applets"
3. Look for "RAM Cleaner" in the available applets list
4. Click "Add to panel"

## Usage

- **Left-click**: Clear RAM cache immediately
- **Middle-click**: Open menu with options
- **Right-click**: Open context menu

## How it Works

The applet uses the Linux kernel's drop_caches mechanism:
- `echo 1 > /proc/sys/vm/drop_caches` clears page cache
- The script requires root privileges, handled securely via polkit
- Desktop notifications provide feedback on the operation

## Security

The applet uses polkit for secure privilege escalation, showing a GUI authentication dialog when needed. This is safer than using sudo in scripts.

## Uninstallation

To remove the applet:

1. Remove it from the panel (right-click → "Remove from panel")
2. Delete the applet directory:
   ```bash
   rm -rf ~/.local/share/cinnamon/applets/ram-cleaner@ramwidget
   ```
3. Remove the polkit policy:
   ```bash
   sudo rm /usr/share/polkit-1/actions/org.ramwidget.clear-ram.policy
   ```

## Requirements

- Linux Mint with Cinnamon desktop
- `notify-send` (usually pre-installed)
- Polkit (usually pre-installed)

## Notes

- The RAM clearing effect is temporary
- Only clears page cache, not application memory
- Requires authentication for security reasons
- Modern systems manage memory efficiently, so manual clearing is rarely necessary
