import type { Course } from '../types'
import Jargon from '../../components/Jargon'

export const networkPaths: Course = {
  id: 'network-paths',
  title: 'Network Paths',
  tagline: 'Top-down, bottom-up, or split the middle.',
  screens: [
    {
      heading: 'A connection is a chain',
      body: <p>Every &ldquo;can&rsquo;t reach X&rdquo; travels a chain: <strong>cable/Wi-Fi → local network → address lookup → tunnel (if any) → the service itself</strong>. The fault is one link. Your job: find which, fast.</p>,
    },
    {
      heading: 'Bottom-up: when NOTHING works',
      body: <p>Start at the physical end. Is Wi-Fi connected to the right <Jargon slug="ssid">network name</Jargon>? Is the <Jargon slug="ethernet">cable</Jargon> seated — swap it, try another jack. One desk dead → cable, jack, or <Jargon slug="switch">switch</Jargon> port. Whole room dead → that room&rsquo;s <Jargon slug="wap">access point</Jargon>.</p>,
    },
    {
      heading: 'Top-down: when ONE thing fails',
      body: <p>Internet fine, but one app or site fails? Start at the top. Wrong account? Service outage (check its status page)? Internal-only tool → is the <Jargon slug="vpn">VPN</Jargon> connected? Fails by name but not for other sites → think <Jargon slug="dns">DNS</Jargon>.</p>,
    },
    {
      heading: 'Divide and conquer: test the middle',
      body: <p>Can&rsquo;t tell which end? Test a midpoint. Can you reach a public website? Yes → your device and local network are fine; the problem is past the building (VPN, the service). No → look local. One midpoint test skips half the chain.</p>,
    },
    {
      heading: 'Printers are networks too',
      body: <p>&ldquo;Printer offline&rdquo; is usually the chain, not the printer: it rebooted and got a new <Jargon slug="ip-address">address</Jargon> from <Jargon slug="dhcp">DHCP</Jargon>, while every Mac&rsquo;s <Jargon slug="print-queue">print queue</Jargon> still points at the old one. Ask: can ANYONE print? Did it lose power recently? Re-add the printer; ask the network admin for a reserved address.</p>,
    },
    {
      heading: 'Choosing your entry point',
      body: <ul>
        <li>Nothing works, one user → <strong>bottom-up</strong> at their desk</li>
        <li>Nothing works, many users, one area → <strong>bottom-up</strong> at shared gear</li>
        <li>One app/site fails, rest fine → <strong>top-down</strong></li>
        <li>Unclear → <strong>test the middle</strong> (public site reachable?)</li>
      </ul>,
    },
  ],
  quiz: [
    {
      prompt: 'A user can watch YouTube but cannot open the internal wiki. Which approach do you take, and what is your first check?',
      idealAnswer: 'Top-down — the chain works to the public internet, so the fault is near the service end. First check whether the VPN is connected, since internal-only tools need the tunnel; then whether the wiki is down for others.',
    },
    {
      prompt: 'Four people in one conference room lose Wi-Fi; the rest of the floor is fine. What does the pattern tell you and what do you do?',
      idealAnswer: 'Multiple users, one location → shared infrastructure, not any laptop: that room\'s access point. Verify from a working area, then restart/report the AP, and offer the room a workaround (hotspot or move) meanwhile.',
    },
    {
      prompt: 'Nobody can print to the shipping-label printer since a power outage. Walk the likely chain of cause and the fix in plain English.',
      idealAnswer: 'The outage rebooted the printer, DHCP handed it a different address, and everyone\'s print queue still points at the old one — so Macs mark it offline. Re-add the printer (or fix the queue) and ask for a reserved/static address so it survives the next outage.',
    },
    {
      prompt: 'When is bottom-up the WRONG place to start? Give an example.',
      idealAnswer: 'When the chain demonstrably works — e.g. the user is browsing the web fine but one site fails. Checking cables then wastes time; start top-down at the failing service, account, or VPN instead.',
    },
  ],
}
