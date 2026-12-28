#include "pico/cyw43_arch.h"

#include <stdlib.h>
#include <stdio.h>
#include <string.h>

#include "bsp/board_api.h"
#include "tusb.h" // look into this library

#include "usb_descriptors.h"

#include "keys.h"
#include "octave_volume_control.h"

//--------------------------------------------------------------------+
// MACRO CONSTANT TYPEDEF PROTYPES
//--------------------------------------------------------------------+

/* Blink pattern
 * - 250 ms  : device not mounted
 * - 1000 ms : device mounted
 * - 2500 ms : device is suspended
 */
enum  {
  BLINK_NOT_MOUNTED = 250,
  BLINK_MOUNTED = 1000,
  BLINK_SUSPENDED = 2500,
};

static uint32_t blink_interval_ms = BLINK_NOT_MOUNTED;

void led_blinking_task(void);
void hid_task(void);


//--------------------------------------------------------------------+
// Device callbacks
//--------------------------------------------------------------------+

// Invoked when device is mounted
void tud_mount_cb(void)
{
  blink_interval_ms = BLINK_MOUNTED;
}

// Invoked when device is unmounted
void tud_umount_cb(void)
{
  blink_interval_ms = BLINK_NOT_MOUNTED;
}

// Invoked when usb bus is suspended
// remote_wakeup_en : if host allow us  to perform remote wakeup
// Within 7ms, device must draw an average of current less than 2.5 mA from bus
void tud_suspend_cb(bool remote_wakeup_en)
{
  (void) remote_wakeup_en;
  blink_interval_ms = BLINK_SUSPENDED;
}

// Invoked when usb bus is resumed
void tud_resume_cb(void)
{
  blink_interval_ms = tud_mounted() ? BLINK_MOUNTED : BLINK_NOT_MOUNTED;
}

//--------------------------------------------------------------------+
// USB HID
//--------------------------------------------------------------------+

/* THE PRIMARY FUNCTION IN THIS FILE, REGISTERS BUTTON PRESSES */
static void send_hid_report(uint8_t report_id)
{
  // skip if hid is not ready yet
  if ( !tud_hid_ready() ) return;

  if (report_id != REPORT_ID_KEYBOARD) return;

  // use to avoid sending multiple consecutive empty reports
  static bool has_keyboard_key = false;

  // octave key ("." or ",") waiting to be sent; held until a report is actually queued
  static uint8_t pending_octave_key = 0;

  uint8_t keycode[6] = {0};
  uint8_t numKeysPressed = getKeys_pressed(keycode);

  // LED reflects notes only, so update it regardless of whether a report goes out
  gpio_put(keyboardLED_GPIOpin, numKeysPressed > 0);

  // only poll for a new octave event when none is waiting (getOctaveShift consumes the event)
  if (pending_octave_key == 0)
  {
    pending_octave_key = getOctaveShift();
  }

  // put the octave key in the next free slot so held notes are never overwritten
  uint8_t numKeys = numKeysPressed;
  bool octaveKeyAdded = false;
  if (pending_octave_key != 0 && numKeys < 6)
  {
    keycode[numKeys++] = pending_octave_key;
    octaveKeyAdded = true;
  }

  if (numKeys > 0)
  {
    // one report per cycle: notes + octave key together
    if (tud_hid_keyboard_report(REPORT_ID_KEYBOARD, 0, keycode))
    {
      has_keyboard_key = true;
      if(octaveKeyAdded){ pending_octave_key = 0; }  // clear only after it was queued
    }
  }
  else if (has_keyboard_key)
  {
    // release report; also clears the octave key, since the next report omits it
    if(tud_hid_keyboard_report(REPORT_ID_KEYBOARD, 0, NULL))
    {
      has_keyboard_key = false;
    }
  }
}
/*
static void send_hid_report(uint8_t report_id)
{
  // skip if hid is not ready yet
  if ( !tud_hid_ready() ) return;

  uint8_t keycode[6] = {0};

  uint8_t numKeysPressed = getKeys_pressed(keycode);

  if(report_id == REPORT_ID_KEYBOARD)
  {
      if (numKeysPressed > 0) // case: at least one button/key is currently pressed
      {
        tud_hid_keyboard_report(REPORT_ID_KEYBOARD, 0, keycode);
        gpio_put(keyboardLED_GPIOpin, true); // light up the LED when at least one note is played
      }
      else // case: no buttons/keys are currently pressed
      {
        tud_hid_keyboard_report(REPORT_ID_KEYBOARD, 0, NULL);
        gpio_put(keyboardLED_GPIOpin, false);
      }
  }

  uint8_t octaveShift = getOctaveShift();
  if(octaveShift != 0)
  {
    if(numKeysPressed < 5)
    {
      keycode[numKeysPressed + 1] = octaveShift;
      tud_hid_keyboard_report(REPORT_ID_KEYBOARD, 0, keycode);
    }
    else
    {
      keycode[0] = octaveShift;
      tud_hid_keyboard_report(REPORT_ID_KEYBOARD, 0, keycode);
    }
  }
}
*/

#if TUSB_VERSION_NUMBER > 1800
// board_millis has been removed from tinyusb. Use tusb_time_millis_api instead
#define board_millis tusb_time_millis_api
#endif

// Every 10ms, we will sent 1 report for each HID profile (keyboard, mouse etc ..)
// tud_hid_report_complete_cb() is used to send the next report after previous one is complete
void hid_task(void)
{
  // Poll every 10ms
  const uint32_t interval_ms = 10;
  static uint32_t start_ms = 0;

  if ( board_millis() - start_ms < interval_ms) return; // not enough time
  start_ms += interval_ms;

  // Remote wakeup
  if ( tud_suspended() )
  {
    // Wake up host if we are in suspend mode
    // and REMOTE_WAKEUP feature is enabled by host
    tud_remote_wakeup();
  }else
  {
    // Send the 1st of report chain, the rest will be sent by tud_hid_report_complete_cb()
    send_hid_report(REPORT_ID_KEYBOARD);
  }
}

// Invoked when sent REPORT successfully to host
// Application can use this to send the next report
// Note: For composite reports, report[0] is report ID
void tud_hid_report_complete_cb(uint8_t instance, uint8_t const* report, uint16_t len)
{
  (void) instance;
  (void) len;

  uint8_t next_report_id = report[0] + 1u;

  if (next_report_id < REPORT_ID_COUNT)
  {
    send_hid_report(next_report_id);
  }
}

// Invoked when received GET_REPORT control request
// Application must fill buffer report's content and return its length.
// Return zero will cause the stack to STALL request
uint16_t tud_hid_get_report_cb(uint8_t instance, uint8_t report_id, hid_report_type_t report_type, uint8_t* buffer, uint16_t reqlen)
{
  // TODO not Implemented
  (void) instance;
  (void) report_id;
  (void) report_type;
  (void) buffer;
  (void) reqlen;

  return 0;
}

// Invoked when received SET_REPORT control request or
// received data on OUT endpoint ( Report ID = 0, Type = 0 )
void tud_hid_set_report_cb(uint8_t instance, uint8_t report_id, hid_report_type_t report_type, uint8_t const* buffer, uint16_t bufsize)
{
  (void) instance;

  if (report_type == HID_REPORT_TYPE_OUTPUT)
  {
    // Set keyboard LED e.g Capslock, Numlock etc...
    if (report_id == REPORT_ID_KEYBOARD)
    {
      // bufsize should be (at least) 1
      if ( bufsize < 1 ) return;

      uint8_t const kbd_leds = buffer[0];

      if (kbd_leds & KEYBOARD_LED_CAPSLOCK)
      {
        // Capslock On: disable blink, turn led on
        blink_interval_ms = 0;
        cyw43_arch_gpio_put(CYW43_WL_GPIO_LED_PIN, true);
      }else
      {
        // Caplocks Off: back to normal blink
        cyw43_arch_gpio_put(CYW43_WL_GPIO_LED_PIN, false);
        blink_interval_ms = BLINK_MOUNTED;
      }
    }
  }
}

//--------------------------------------------------------------------+
// BLINKING TASK
//--------------------------------------------------------------------+
void led_blinking_task(void)
{
  static uint32_t start_ms = 0;
  static bool led_state = false;

  // blink is disabled
  if (!blink_interval_ms) return;

  // Blink every interval ms
  if ( board_millis() - start_ms < blink_interval_ms) return; // not enough time
  start_ms += blink_interval_ms;

  cyw43_arch_gpio_put(CYW43_WL_GPIO_LED_PIN, led_state);
  led_state = 1 - led_state; // toggle
}