/**
 * Directories that list us and ask for their badge or a link in return. One gets in once we are submitted there and out
 * again when they refuse us. The images lie on our own server, theirs would see every visitor's address.
 */
export const BADGES: {
  name: string;
  href: string;
  /** Without an image it is a text link. */
  src?: string;
  width?: number;
  /** A link search engines count, only where the directory delists us without it. */
  follow?: true;
}[] = [
  {
    name: "Neeed Directory",
    href: "https://neeed.directory/products/werkright?utm_source=werkright",
    src: "/badges/neeed.directory.svg",
    width: 76,
  },
  {
    name: "Findly.tools",
    href: "https://findly.tools/werkright?utm_source=werkright&utm_medium=badge",
    src: "/badges/findly.tools.webp",
    width: 76,
  },
  {
    name: "Twelve Tools",
    href: "https://twelve.tools",
    src: "/badges/twelve.tools.svg",
    width: 89,
  },
  {
    name: "SaaSearch",
    href: "https://saasearch.io/product/werkright?utm_source=badge&utm_medium=referral&utm_campaign=featured_badge&ref=saasearch",
    src: "/badges/saasearch.io.webp",
    width: 122,
  },
  {
    name: "Launchpadly",
    href: "https://launchpadly.co/startup/werkright?ref=badge",
    src: "/badges/launchpadly.co.svg",
    width: 130,
  },
  {
    name: "StartupOG",
    href: "https://startupog.com/products/werkright",
    src: "/badges/startupog.com.webp",
    width: 111,
  },
  {
    name: "Discoverly",
    href: "https://discoverly.tech/",
    src: "/badges/discoverly.tech.svg",
    width: 89,
  },
  {
    name: "GetLaunchPod",
    href: "https://getlaunchpod.com/product/werkright-864848",
    src: "/badges/getlaunchpod.com.svg",
    width: 92,
    follow: true,
  },
  {
    name: "MegaLaunch",
    href: "https://megalaun.ch/",
    src: "/badges/megalaun.ch.svg",
    width: 93,
  },
  {
    name: "SwipeToLaunch",
    href: "https://swipetolaunch.com/p/werkright?ref=badge",
    src: "/badges/swipetolaunch.com.svg",
    width: 110,
    follow: true,
  },
  {
    name: "MochiLaunch",
    href: "https://www.mochilaunch.com/get-free-backlink",
    src: "/badges/mochilaunch.com.svg",
    width: 89,
  },
  {
    name: "FuelFeed",
    href: "https://fuelfeed.io/l/werkright",
    src: "/badges/fuelfeed.io.svg",
    width: 111,
  },
  {
    name: "Fast Launch",
    href: "https://fastlaunch.dev/productivity/werkright",
    src: "/badges/fastlaunch.dev.svg",
    width: 81,
  },
  {
    name: "Product Tower",
    href: "https://www.product-tower.com",
    src: "/badges/product-tower.com.png",
    width: 90,
  },
  {
    name: "Sell With boost",
    href: "https://sellwithboost.com",
    src: "/badges/sellwithboost.com.svg",
    width: 96,
  },
  {
    name: "Buildlist",
    href: "https://buildlist.io",
    src: "/badges/buildlist.io.svg",
    width: 48,
  },
  {
    name: "Find Alternative",
    href: "https://findalternative.to/werkright/about?utm_source=badge",
    src: "/badges/findalternative.to.svg",
    width: 111,
    follow: true,
  },
  {
    name: "Yo.directory",
    href: "https://yo.directory",
    src: "/badges/yo.directory.svg",
    width: 67,
    follow: true,
  },
  {
    name: "The Launch Directory",
    href: "https://thelaunchdirectory.com/launch/werkright",
    src: "/badges/thelaunchdirectory.com.svg",
    width: 111,
  },
  {
    name: "Maker Launches",
    href: "https://makerlaunches.com/launch/werkright",
    src: "/badges/makerlaunches.com.svg",
    width: 111,
  },
  {
    name: "Rapid Launches",
    href: "https://rapidlaunches.com/launch/werkright",
    src: "/badges/rapidlaunches.com.svg",
    width: 111,
  },
  {
    name: "Product Debuts",
    href: "https://productdebuts.com/launch/werkright",
    src: "/badges/productdebuts.com.svg",
    width: 111,
  },
  {
    name: "SaaS Directory List",
    href: "https://saasdirectorylist.com/launch/werkright",
    src: "/badges/saasdirectorylist.com.svg",
    width: 111,
  },
  {
    name: "Beast Launches",
    href: "https://beastlaunches.com/launch/werkright",
    src: "/badges/beastlaunches.com.svg",
    width: 111,
  },
  {
    name: "SaaS Directory Info",
    href: "https://saasdirectoryinfo.com/launch/werkright",
    src: "/badges/saasdirectoryinfo.com.svg",
    width: 111,
  },
];
