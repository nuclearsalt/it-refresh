import type { Course } from '../types'
import Jargon from '../../components/Jargon'

export const sliceThePie: Course = {
  id: 'slice-the-pie',
  title: 'Slice the Pie',
  tagline: 'Halve the problem space with every question.',
  screens: [
    {
      heading: 'One question, half the suspects',
      body: <p>Don&rsquo;t guess at fixes. Ask the question that <strong>eliminates half of what could be wrong</strong>. Then ask again. Three good slices beat thirty random fixes.</p>,
    },
    {
      heading: 'Slice 1: Device — or not device?',
      body: <p>Does it happen <strong>only on this machine</strong>? Ask: does a coworker see it too? Does it happen on your phone? In another room? If others see it → stop debugging the laptop. Look at the <Jargon slug="wap">access point</Jargon>, the <Jargon slug="router">router</Jargon>, the service itself.</p>,
    },
    {
      heading: 'Slice 2: Hardware — or software?',
      body: <p>If it IS the device: does the <em>pattern</em> track something physical? Dies only on battery, crashes when the lid moves, works when plugged in → hardware. Survives in another user account or after an update → software.</p>,
    },
    {
      heading: 'Slice 3: OS — or one app?',
      body: <p>If it&rsquo;s software: <strong>one app or everything?</strong> Only Excel crashes → Excel-level (update, reinstall). Everything is slow → system-level: a runaway <Jargon slug="process">process</Jargon> eating <Jargon slug="cpu">CPU</Jargon>, full <Jargon slug="storage">storage</Jargon>, too little free <Jargon slug="ram">memory</Jargon>.</p>,
    },
    {
      heading: 'The questions that slice',
      body: <ul>
        <li>&ldquo;Does it happen for anyone else?&rdquo; (device vs not)</li>
        <li>&ldquo;What changed most recently?&rdquo; (points at the cause)</li>
        <li>&ldquo;Does it happen everywhere, or just here?&rdquo; (location)</li>
        <li>&ldquo;One app, or everything?&rdquo; (scope)</li>
        <li>&ldquo;Plugged in, or on battery?&rdquo; (power/hardware)</li>
      </ul>,
    },
    {
      heading: 'When slicing misleads',
      body: <p>Intermittent faults, two overlapping problems, or lying symptoms can survive your slices. If two slices contradict each other, stop slicing — switch method: walk the path end-to-end instead (see the Network Paths course), or reproduce the failure on demand first.</p>,
    },
  ],
  quiz: [
    {
      prompt: '"The internet is down!" says one user. What is your very first slicing question, and what does each answer tell you?',
      idealAnswer: 'Ask whether anyone else is affected / does it fail on another device. If others are down too, it\'s the network side (access point, router, ISP), not their machine. If it\'s only them, focus on their device or its connection.',
    },
    {
      prompt: 'A MacBook restarts randomly. It never happens while plugged in at the desk. Which side of which slice does that pattern point to, and why?',
      idealAnswer: 'Hardware — the pattern tracks power/battery, something physical, not any app or OS behavior. On-battery-only failures point at a failing battery, so verify battery health and plan a repair rather than reinstalling software.',
    },
    {
      prompt: 'A user says everything is slow. What single scope question do you ask next, and name one system-level cause for each possible answer.',
      idealAnswer: 'Ask: one app or everything? If one app — that app is hung or outdated (quit/update it). If everything — system level: a runaway process pinning the CPU, nearly-full disk, or too many apps crowding memory.',
    },
  ],
}
