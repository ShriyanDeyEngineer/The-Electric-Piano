/* Items related to a electric piano button/key declarations */

#ifndef KEYS_H
#define KEYS_H

#include <stdint.h>

// 12 notes per octave
#define NUM_KEYS 12
#define keyboardLED_GPIOpin 14

void electricKeyBoard_init();
uint8_t getKeys_pressed(uint8_t keycode[6]);

void lightUpKeyLEDs();

extern int keys_GPIO_pinNums[NUM_KEYS];
extern uint8_t keys_HID_codes[NUM_KEYS]; // HID keycode for each key

#endif
