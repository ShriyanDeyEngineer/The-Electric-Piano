/* Items related to a electric piano button/key declarations */

#ifndef KEYS_H
#define KEYS_H

#include <stdint.h>

#define NUM_KEYS 7 // 12 notes per octave

void electricKeyBoard_init();
uint8_t getKeys_pressed(uint8_t keycode[6]);

extern int keys_GPIO_pinNums[NUM_KEYS];
extern uint8_t keys_HID_codes[NUM_KEYS]; // HID keycode for each key

#endif
