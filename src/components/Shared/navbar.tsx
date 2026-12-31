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
import { SAVORIA_LOGO } from "@/src/assets/savoriaLogo";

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
          <NextLink className="flex justify-start items-center gap-2.5" href="/" aria-label="Savoria home">
            <Image
              alt="Savoria"
              className="h-10 w-10 rounded-xl object-cover shadow-sm"
              height={40}
              src={SAVORIA_LOGO} unoptimized
              width={40}
            />
            <span className="text-xl font-extrabold tracking-tight">Savoria</span>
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
