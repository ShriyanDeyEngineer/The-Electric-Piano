/*
 * The MIT License (MIT)
 *
 * Copyright (c) 2019 Ha Thach (tinyusb.org)
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in
 * all copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
 * THE SOFTWARE.
 */

 /* Authors: Dat Vu, Shriyan Dey, Joy Deng, Naomi Rahn, Maaz Rahman, & Aadi Sharma */

#include "pico/cyw43_arch.h"
#include "bsp/board_api.h"
#include "tusb.h" 

#include "keys.h"

void led_blinking_task(void);
void hid_task(void);

/*------------- MAIN -------------*/
int ledPIN = 14;

// keys
/*int key_C = 19;
int key_Eflat_Dsharp = 16;
int key_G = 17;
int key_Aflat_Gsharp = 18;*/

//Keyboard.begin();
int main(void)
{
  board_init();

  if(cyw43_arch_init())
  {
    return -1;
  }

  // LED - Lights up when a note is played
  gpio_init(ledPIN);
  gpio_set_dir(ledPIN, GPIO_OUT);

  // Initialize buttons as key inputs
  /*gpio_init(key_C);
  gpio_set_dir(key_C, GPIO_IN);
  gpio_pull_up(key_C);

  gpio_init(key_Eflat_Dsharp);
  gpio_set_dir(key_Eflat_Dsharp, GPIO_IN);
  gpio_pull_up(key_Eflat_Dsharp);

  gpio_init(key_G);
  gpio_set_dir(key_G, GPIO_IN);
  gpio_pull_up(key_G);

  gpio_init(key_Aflat_Gsharp);
  gpio_set_dir(key_Aflat_Gsharp, GPIO_IN);
  gpio_pull_up(key_Aflat_Gsharp);*/
  electricKeyBoard_init();

  // init device stack on configured roothub port
  const tusb_rhport_init_t rh_init = {
    .role = TUSB_ROLE_DEVICE,
    .speed = TUD_OPT_HIGH_SPEED ? TUSB_SPEED_HIGH : TUSB_SPEED_FULL
  };
  TU_ASSERT(tud_rhport_init(BOARD_TUD_RHPORT, &rh_init));
  board_init_after_tusb();

  while (1)
  {
    tud_task(); // tinyusb device task, registers keyboard input/button/key presses
    led_blinking_task();

    /*// light up LED if a key is pressed
    if (!gpio_get(key_C) || !gpio_get(key_Eflat_Dsharp) || !gpio_get(key_G) || !gpio_get(key_Aflat_Gsharp))
    {
        gpio_put(ledPIN, true);
        //printf("ON");
    }
    else 
    {
      gpio_put(ledPIN, false);
      //printf("OFF");
    }*/

    hid_task();
  }
}
