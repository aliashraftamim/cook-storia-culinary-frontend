"use client";

import {
  NavbarBrand,
  NavbarContent,
  NavbarItem,
  Navbar as NextUINavbar,
} from "@nextui-org/navbar";
import Image from "next/image";
import NextLink from "next/link";

import CSProfileDropDown from "../commonUi/CSProfileDropDown";
import { ThemeSwitch } from "../theme-switch";

export const Navbar = () => {
  return (
    <NextUINavbar
      className="z-40 border-b border-default-100 bg-background/90 backdrop-blur"
      maxWidth="full"
      position="sticky"
      classNames={{ wrapper: "mx-auto w-full max-w-[1600px] px-5" }}
    >
      <NavbarContent
        className="p-0"
        justify="start"
      >
        <NavbarBrand as="li" className="gap-3 max-w-fit">
          <NextLink className="flex justify-start items-center gap-1" href="/">
        
            <Image
              alt="Site logo"
              className="h-10 w-10 rounded-lg object-cover"
              height={40}
              src="/logo.svg"
              width={40}
            />
          </NextLink>
        </NavbarBrand>
      </NavbarContent>

      <NavbarContent
        className="flex"
        justify="end"
      >
        <NavbarItem className="flex gap-3 justify-end items-center h-full">
          <ThemeSwitch />
          <CSProfileDropDown />
        </NavbarItem>
      </NavbarContent>
    </NextUINavbar>
  );
};
