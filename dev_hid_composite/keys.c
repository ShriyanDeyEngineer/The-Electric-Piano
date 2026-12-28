/* Items related to a electric piano button/key definitions */
#include "keys.h"
#include <stdint.h>
#include "pico/stdlib.h"
#include "tusb.h"

int keys_GPIO_pinNums[NUM_KEYS] = {19, 16, 17, 18, 20, 21, 22, 13, 12, 11, 10, 9};
uint8_t keys_HID_codes[NUM_KEYS] = {HID_KEY_C, HID_KEY_D, HID_KEY_E, HID_KEY_F, HID_KEY_G, HID_KEY_A, HID_KEY_B, HID_KEY_O, HID_KEY_I, HID_KEY_U, HID_KEY_Y, HID_KEY_T};

void electricKeyBoardKeys_init()
{
    for(int i = 0; i < NUM_KEYS; i++) // initialize/assign each key/button to a keyboard input
    {
        gpio_init(keys_GPIO_pinNums[i]);
        gpio_set_dir(keys_GPIO_pinNums[i], GPIO_IN);
        gpio_pull_up(keys_GPIO_pinNums[i]);
    }

    // LED - Lights up when a note is played
    gpio_init(keyboardLED_GPIOpin);
    gpio_set_dir(keyboardLED_GPIOpin, GPIO_OUT);
}

uint8_t getKeys_pressed(uint8_t keycode[6])
{
    int numKeysPressed = 0;

    for(int i = 0; i < NUM_KEYS; i++)
    {
        if(!gpio_get(keys_GPIO_pinNums[i]))
        { 
            if(i > 5) // makes sure to set keyCode slots within its byte size
            { 
                keycode[0] = keys_HID_codes[i]; 
            }
            else
            {
                keycode[i] = keys_HID_codes[i];
            }
            
            numKeysPressed++;
        }
    }

    return numKeysPressed;
}
