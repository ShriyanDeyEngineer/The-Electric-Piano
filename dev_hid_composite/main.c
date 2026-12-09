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

#include <stdio.h>
#include <string.h>
#include <stdlib.h>

#include "pico/cyw43_arch.h"
#include "bsp/board_api.h"
#include "tusb.h" // look into this library

#include "usb_descriptors.h"

void led_blinking_task(void);
void hid_task(void);

/*------------- MAIN -------------*/
int buttonInputPIN = 19;
int ledPIN = 14;

int inputButtonPIN2 = 16;
int inputButtonPIN3 = 17;
int inputButtonPIN4 = 18;

//Keyboard.begin();
int main(void)
{
  board_init();

  if(cyw43_arch_init())
  {
    return -1;
  }

  gpio_init(buttonInputPIN);
  gpio_set_dir(buttonInputPIN, GPIO_IN);
  gpio_pull_up(buttonInputPIN);

  gpio_init(ledPIN);
  gpio_set_dir(ledPIN, GPIO_OUT);


  gpio_init(inputButtonPIN2);
  gpio_set_dir(inputButtonPIN2, GPIO_IN);
  gpio_pull_up(inputButtonPIN2);

  gpio_init(inputButtonPIN3);
  gpio_set_dir(inputButtonPIN3, GPIO_IN);
  gpio_pull_up(inputButtonPIN3);

  gpio_init(inputButtonPIN4);
  gpio_set_dir(inputButtonPIN4, GPIO_IN);
  gpio_pull_up(inputButtonPIN4);

  
  // init device stack on configured roothub port
  const tusb_rhport_init_t rh_init = {
    .role = TUSB_ROLE_DEVICE,
    .speed = TUD_OPT_HIGH_SPEED ? TUSB_SPEED_HIGH : TUSB_SPEED_FULL
  };
  TU_ASSERT(tud_rhport_init(BOARD_TUD_RHPORT, &rh_init));
  board_init_after_tusb();

  while (1)
  {
    tud_task(); // tinyusb device task
    led_blinking_task();

    if (!gpio_get(buttonInputPIN) || !gpio_get(inputButtonPIN2) || !gpio_get(inputButtonPIN3) || !gpio_get(inputButtonPIN4))
    {
        gpio_put(ledPIN, true);
        //printf("ON");
    }
    else 
    {
      gpio_put(ledPIN, false);
      //printf("OFF");
    }

    hid_task();
  }
}
