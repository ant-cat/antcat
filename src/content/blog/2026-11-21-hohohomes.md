---
title: "HoHoHomes: A Map of Who's Lit Tonight"
date: 2026-11-21
categories: ["Experiments", "Building"]
tags: ["next.js", "maplibre", "openstreetmap", "vercel-blob", "vercel", "ai"]
---

It's been crazy rainy here in Jacksonville. For days, it's been pouring. When Friday night rolled around, we were giddily ready to order Chinese and start watching Christmas movies. With over an hour to wait for delivery, I put real pants back on and headed to go pick it up.

In my six block drive, I noticed neighbors already had their houses ready for Christmas. Twinkly lights, blow ups, trees...it was all there for a few spots. It got me excited to take our 5yr old on the annual light hunt. Then it hit me, I wished there was  a PokemonGo / Waze for Christmas lights to help other people find them.

In the parking lot of the Chan's Chinese, I started to build.

<div style="font-family: -apple-system, BlinkMacSystemFont, &quot;Segoe UI&quot;, Roboto, &quot;Helvetica Neue&quot;, Arial, sans-serif; border: 1px solid rgb(224, 224, 224); border-radius: 12px; padding: 20px; max-width: 500px; background: rgb(255, 255, 255); box-shadow: rgba(0, 0, 0, 0.05) 0px 2px 8px; margin: 0 0 1.6em;"><div style="display: flex; align-items: center; gap: 12px; margin-bottom: 12px;"><img alt="HoHoHomes" src="https://ph-files.imgix.net/403271af-079f-4ebb-a0f4-ed330909734c.png?auto=compress,format&amp;codec=mozjpeg&amp;cs=strip&amp;fit=crop&amp;h=80&amp;w=80" style="width: 64px; height: 64px; border-radius: 8px; object-fit: cover; flex-shrink: 0;"><div style="flex: 1 1 0%; min-width: 0px;"><h3 style="margin: 0px; font-size: 18px; font-weight: 600; color: rgb(26, 26, 26); line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">HoHoHomes</h3><p style="margin: 4px 0px 0px; font-size: 14px; color: rgb(102, 102, 102); line-height: 1.4; overflow: hidden; text-overflow: ellipsis; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical;">A crowd-sourced map of Christmas lights near you</p></div></div><a href="https://www.producthunt.com/products/hohohomes?embed=true&amp;utm_source=embed&amp;utm_medium=post_embed" target="_blank" rel="noopener" style="display: inline-flex; align-items: center; gap: 4px; margin-top: 12px; padding: 8px 16px; background: rgb(255, 97, 84); color: rgb(255, 255, 255); text-decoration: none; border-radius: 9999px; font-size: 16px; font-weight: 600; line-height: 1.5;">Check it out on Product Hunt →</a></div>

## Goals
* Least amount of friction to keep it fun
* No accounts
* No app to download
* All cheer is respected no matter how big or small, which means all houses should be eligible to be displayed. Going all out gets extra snaps for extra effort.
* Try to avoid moderation and hurtful actions from the crowd (fingers crossed)

## What it does

HoHoHomes is a crowd-sourced map of Christmas lights across the US. It started in Jacksonville and now covers the whole country. Zoomed out, each city glows with its count. Closer in, houses gather into glowing neighborhood "Hot Zones" like *San Marco • 14 houses*. Tap one and the map flies in until every house is its own little twinkling light.

Adding a house is one tap. Hit **🎄 I see lights here** and the pin drops right where you are, snapped onto the nearest house. Undo it, nudge it, or tag the vibe with one more tap: 🎶 Music Sync, 🎈 Inflatable Jungle, ✨ Clark Griswold, 🕯️ Classic & Cozy.

Tap any house and you can confirm it's **Lit Tonight ✨**. Houses nobody has confirmed in three days fade out until someone does.

No accounts. No sign-up. It only stores where the house is, its tags and when it was last seen lit.

[Try it →](https://hohohomes.app)

## The stack

- **Next.js 16** on Vercel
- **MapLibre GL** with free OpenFreeMap tiles (OpenStreetMap data)
- **Photon** for address search and naming the neighborhoods
- **Vercel Blob** holding every house in one JSON file, written with ETag checks so two people adding at once don't overwrite each other

Claude and I built it together. The first version went up just after midnight. The redesign happened that same afternoon.

## What I actually learned

**Design for the passenger.**

The person using this is in a moving car at night, or walking with a kid on their shoulders. The first version asked them to tap the button, then tap the map, then fill in a little form. That's three things too many. Now it saves first and asks questions later: drop the pin, offer Undo. Undo is kinder than a confirm button.

**Density over epicness**

This is about me more than the product. I learned that I believe that density of holidays houses matters more than one giant epic display. Claude helped me to push this a bit further and account for houses that may go dark. It suggested that the count of houses mattered less than knowing which ones are actually on. One tap to say “still lit” and a slow fade for the ones nobody has vouched for turned out to be the feature, not a nice-to-have.

**People think in neighborhoods, not dots.**

Zoomed out, a pile of overlapping dots tells you nothing. A soft golden glow with "Riverside" on it tells you where to drive. The tricky part was the edges: the first version happily merged San Marco and Riverside into one zone, then flew you to the empty space between them.

## What's next

The season is short, which is kind of the point. What I'd like to get to before it ends:

- A "drive this route" mode that strings the best houses together
- Photos, if I can do them without turning it into a moderation job
- Other cities, if people ask

---

*This is part of my [experiments](/experiments) series (small things I build, ship, and write about).*

***
## By the numbers

Analytics went on the night of November 22, so these numbers cover the first three full weeks after that, November 23 to December 13.

<div style="display:flex;flex-wrap:wrap;gap:12px;margin:1.2em 0 1.6em">
<div style="flex:1 1 140px;background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:14px 16px"><div style="font-family:var(--serif);font-size:2rem;line-height:1.1;color:var(--amber)">944</div><div style="font-size:0.85rem;color:var(--text2)">visitors, 1,319 page views</div></div>
<div style="flex:1 1 140px;background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:14px 16px"><div style="font-family:var(--serif);font-size:2rem;line-height:1.1;color:var(--amber)">203</div><div style="font-size:0.85rem;color:var(--text2)">houses added by 90 people</div></div>
<div style="flex:1 1 140px;background:var(--surface);border:1px solid var(--border);border-radius:8px;padding:14px 16px"><div style="font-family:var(--serif);font-size:2rem;line-height:1.1;color:var(--amber)">369</div><div style="font-size:0.85rem;color:var(--text2)">houses on the map, 24 cities glowing</div></div>
</div>

<figure style="margin:0 0 1.6em" aria-label="Daily visitors, November 23 to December 13: 92, 59, 24, 18, 16, 112, 90, 60, 68, 35, 24, 29, 83, 37, 48, 23, 20, 21, 27, 33, 25">
<div style="display:flex;align-items:flex-end;gap:3px;height:150px;border-bottom:1px solid var(--border);padding-top:18px">
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">92</span><div style="width:100%;height:82%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">59</span><div style="width:100%;height:53%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">24</span><div style="width:100%;height:21%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">18</span><div style="width:100%;height:16%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">16</span><div style="width:100%;height:14%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text);font-weight:600">112</span><div style="width:100%;height:100%;background:var(--amber);border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">90</span><div style="width:100%;height:80%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">60</span><div style="width:100%;height:54%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">68</span><div style="width:100%;height:61%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">35</span><div style="width:100%;height:31%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">24</span><div style="width:100%;height:21%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">29</span><div style="width:100%;height:26%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text);font-weight:600">83</span><div style="width:100%;height:74%;background:var(--amber);border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">37</span><div style="width:100%;height:33%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">48</span><div style="width:100%;height:43%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">23</span><div style="width:100%;height:21%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">20</span><div style="width:100%;height:18%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">21</span><div style="width:100%;height:19%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">27</span><div style="width:100%;height:24%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">33</span><div style="width:100%;height:29%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
<div style="flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%"><span style="font-family:var(--mono);font-size:0.7rem;color:var(--text2)">25</span><div style="width:100%;height:22%;background:var(--amber);opacity:.75;border-radius:4px 4px 0 0"></div></div>
</div>
<div style="display:flex;gap:3px;font-family:var(--mono);font-size:0.7rem;color:var(--text3);margin-top:6px"><span style="flex:1;text-align:center">23</span><span style="flex:1;text-align:center">24</span><span style="flex:1;text-align:center">25</span><span style="flex:1;text-align:center">26</span><span style="flex:1;text-align:center">27</span><span style="flex:1;text-align:center">28</span><span style="flex:1;text-align:center">29</span><span style="flex:1;text-align:center">30</span><span style="flex:1;text-align:center">1</span><span style="flex:1;text-align:center">2</span><span style="flex:1;text-align:center">3</span><span style="flex:1;text-align:center">4</span><span style="flex:1;text-align:center">5</span><span style="flex:1;text-align:center">6</span><span style="flex:1;text-align:center">7</span><span style="flex:1;text-align:center">8</span><span style="flex:1;text-align:center">9</span><span style="flex:1;text-align:center">10</span><span style="flex:1;text-align:center">11</span><span style="flex:1;text-align:center">12</span><span style="flex:1;text-align:center">13</span></div>
<figcaption style="font-size:0.8rem;color:var(--text3);margin-top:8px">Daily visitors, November 23 to December 13. December 5 was Product Hunt launch day (days run midnight to midnight UTC)</figcaption>
</figure>

**Lights are a weekend thing (mostly).** After the first rush, the big days were weekends: 112 visitors on Saturday, November 28, 90 on Sunday, and 83 on launch Saturday, December 5. Since then it's settled around 20 to 50 a day, and last weekend barely bumped it (33 and 25). Houses still come in bursts, though. December 13 had 25 houses added, the most in a day since November 30.

**What people tapped.** Adding a house is still the main thing, 203 times. After that: the ways to give card 49, Worth the Drive 🤩 49, Lit Tonight ✨ 46, Light up the block 45, and Share 15.

**Where people came from.** About 2 in 3 visitors come in with no referrer at all, which mostly means a link tapped in a text or a group chat. After that it's Facebook (about 165 across its apps), LinkedIn (about 60), Google search (about 40), Reddit (about 20), Microsoft Teams (19), and Product Hunt (3).

***

## The Product Hunt experiment

I'd never launched anything on Product Hunt, so HoHoHomes became the test. It went live Saturday, December 5 at 12:01 AM Pacific. I picked a Saturday over a Friday because there's less competition on the weekend, and light hunting is a weekend thing anyway.

The prep was real. Six gallery images and a GIF, a first comment about why I built it, a Product Hunt card on this post and on the How it works page, and a little "We're on Product Hunt today" pill on the map that only showed up on launch day. The night before, Claude and I loaded twelve of the best displays in Reno and fourteen of California's famous light neighborhoods, so anyone coming in from the West Coast wouldn't land on an empty map.

The result: 5 upvotes and 42nd for the day. The top ten finished somewhere between 71 and 130.

Launch day itself was a good day, 83 visitors. Product Hunt sent 1 of them. Facebook sent 7. Since then, Product Hunt has sent 3 people in all, and 5 people tapped the pill on the map.

Nope, it didn't move the needle. But it was worth doing once to find out.

## One comment on Hacker News

Sunday night, December 13, around 11 PM, I left a comment about HoHoHomes in Hacker News' monthly "Ask HN: What are you working on?" thread. No launch, no prep, just a few lines about what it is.

37 people showed up in the next hour. Hacker News has sent 35 people so far, more than ten times what Product Hunt sent.

Then Monday afternoon Facebook picked up again, with about 50 people by 3 PM. Put together, Monday, December 14 already had 128 visitors by 3 PM Eastern, the best day HoHoHomes has had.

## What I learned since launch

**Product Hunt is a community, not a billboard.** It rewards makers who show up there all year and have people ready to upvote at midnight. I showed up for the first time with a seasonal map for families. The replies on launch day are yours to write too (Product Hunt doesn't allow AI written comments), which is fair, but it means you have to be around for it.

**The audience is where people already are.** Texts, group chats and Facebook keep bringing people in. A neighbor sharing it in a local group does more than a launch on a site full of builders.

**Tell people what to do.** Only about 1 in 10 visitors ever added a house. So I added a hand-drawn arrow, "Pin lights that you see!", pointing at the add button. Since it went up on December 3, 117 people have seen it and 30 of them went on to pin lights, about 1 in 4. They were already zoomed into a city, so they were probably more into it to begin with… but it's the best nudge so far.

**An empty map is a bad first impression.** Every new city starts blank, and blank says "nobody's here". Preloading the big shows and the famous neighborhoods gives a first visitor something to drive to, and something to add next to.

***

**Stephen Wilson Jr. - Calico Creek (Acoustic)**

<iframe width="100%" style="aspect-ratio:16/9;border-radius:6px;margin:1em 0" src="https://www.youtube.com/embed/I-i8kojrS9o" frameborder="0" allowfullscreen></iframe>

***

## Release notes

HoHoHomes keeps changing through the season. Every release gets a note here, newest first.

### v3.4 · December 14, 2026 · Tap the map to add

- **Tap the map.** Zoomed in to street level, one tap on the map adds a house right where you tapped, no button first. From farther out, a tap flies you in so the next tap can pick the house. Tapping to close a card, or double-tapping to zoom, never adds one.
- **Closer to home.** The location button now lands at street level, close enough to tell which house is yours.
- **A clearer hint.** The address box now says "Tap the map or Add by address".

### v3.3 · December 4, 2026 · Reno and California

- **Reno and Sparks.** Twelve of the best displays around Reno are on the map, from Home for the Holidays at Greater Nevada Field and the Hidden Valley Parade of Lights to home shows like the Dancing Moon Court Singing Santa.
- **California's light neighborhoods.** Fourteen neighborhoods known for going all in now glow on the map, like Christmas Tree Lane in Altadena, Candy Cane Lane in El Segundo, the Fab 40s in East Sacramento and Jingle Bell Hill in El Cajon.
- **Behind the scenes.** The admin page can now load a whole set of neighborhoods with one tap, not just public displays.

### v3.2 · December 3, 2026 · Pin lights that you see

- **A little nudge.** The first time you zoom into a city, a hand-drawn arrow points at the add button and says "Pin lights that you see!" It shows once per visit, stays for three seconds after you tap or move the map, then fades.
- **The arrow goes away.** In its first version the arrow could get stuck on screen if the map was still zooming when it appeared. Fixed the next day.

### v3.1 · December 2, 2026 · Launch day

- **We're on Product Hunt.** The How it works page has a Product Hunt card, and on launch day a small pill under the top bar said "We're on Product Hunt today". It switched itself on and off with the Pacific date.

### v3.0 · November 30, 2026 · Neighborhoods and giving back

The busiest day of changes so far, and a few of them undo earlier decisions.

- **Tag a whole neighborhood.** Some streets go all in together, so adding lights now offers 🏘️ Neighborhood next to Home and Public display. Name the area, like a loop or a subdivision, and it gets a warm named glow on the map. Anyone who's been through can tap "I drove it too" to make it glow brighter.
- **Ways to give, inside the Santa hat.** Once you've zoomed into an area or lit a house, the Santa hat glows and wiggles with a little gold dot. Tap it for three ways to help this season: Toys for Tots, the Salvation Army Angel Tree and your local food bank. This one took three tries in one day. It started as a card above the bottom dock, which crowded the bottom and showed up too early, then became a gift button of its own, and finally got folded into the hat that was already there.
- **A blue you-are-here dot.** Finding your location used to fly the map to you and then draw nothing, so you couldn't tell which house you were next to. Now a blue dot with an accuracy halo marks your spot and follows you while the app is open.
- **"Displays lit."** The top bar now counts everything as displays lit. I tried splitting it into homes and public displays (54 homes · 204 ⭐), styled it, squeezed it onto one line for small phones, and then went back to one number.
- **Typing an address does what you expect.** While there's text in the address box, the big button reads "Add lights at this address". Clear the box and "I see lights here" comes back, so only that button ever asks for your location.
- **Public displays show up right away.** In v2.4 a display's name stayed hidden until a second person confirmed it. Now a tagged display is a named gold star straight away, including the ones that were still waiting, and every extra look counts as a vote. The confirm step is still in the code if it's needed again, and the same goes for neighborhoods.
- **"Your home?"** Every house card has a quiet link for asking to take a house off the map, with an optional note. I see the requests and decide. The "Created by Ant.Cat" credit moved onto the map credits line.

### v2.9 · November 29, 2026 · One night only

- **Events that happen once.** Some of the best light nights are a single evening, like a luminaria walk or a boat parade. Displays can now list their exact nights: on the night, the star gets a Tonight tag and a ripple; between nights it looks pale and says when the next one is; after the last night it's gone.
- **More Jacksonville.** Added Beauclerc Christmas Lights, Luminary Night at the Lighthouse, the Regatta of Lights and the Riverside Avondale Luminaria from a local guide, and fixed a few names and dates that were off.
- **Missoula.** Holidays on Higgins in Missoula, Montana is on the map.
- **City pages search engines can trust.** City pages and the sitemap are now built fresh on each visit from the same counts, so Google stops seeing a page as hidden right after the sitemap told it the page exists.

### v2.8 · November 26, 2026 · Light up the block

- **One tap from a car.** "I see lights here" now lights up the stretch of street you're on, like the 1200 block of a street, without needing the exact house. Every tap from another person makes that block glow brighter. If you do know the house, tap the glowing block and pin it, and the house takes over. If your location is off or fuzzy, or there's no named street nearby, it falls back to adding a house.
- **Fewer pages hidden from search.** City pages no longer tell search engines to skip them when the house count can't be read for a moment.

### v2.7 · November 25, 2026 · Every light stays on

- **No more fading.** Back in v1.1, houses nobody had confirmed for three days dimmed until someone tapped Lit Tonight. Now every house stays lit, and each vote (Lit Tonight, Worth the Drive, or someone else adding the same house) makes its light bigger and its glow wider. Public displays keep their own dates.
- **About 200 big light shows.** 79 public displays across Florida, plus 114 more across 21 large US metros, each of those checked against its own page or a 2026 local listing.
- **Behind the scenes.** Loading those shows used to mean running commands in Terminal. Now there's a small admin page with a Load button for each set.

### v2.6 · November 24, 2026 · Clearer when things go wrong

- **Location help that helps.** Every location problem used to say the same "Couldn't get your location". Now a small card says what actually happened (location is off for the site, the phone couldn't find you, or it took too long) and how to fix it on your phone or browser. If you opened the link inside Instagram or Facebook, it tells you to open it in Safari or Chrome.
- **Every area keeps its own glow.** Zoomed all the way out, the whole country was folding into one big glow named Jacksonville. Areas are now grouped by distance on the ground instead of on the screen, so each one keeps its own glow, count and name.

### v2.5 · November 23, 2026 · Instant and shareable

- **Lights on the moment you tap.** A new house lights up the second you tap Add, and the save catches up in the background. If it fails, the light fades out and asks you to try again.
- **Share previews that say what this is.** A shared link now leads with "Let's go Christmas light hunting", the place sits in a little pill, and the message reads like a person sent it. House counts only show once an area has 20 or more homes.

### v2.4 · November 22, 2026 · Public light shows

- **Gold stars for the big shows.** When you add lights, you can now say whether it's a home or a public display, like a farm, park, church or business, and give it a name. Displays show up as gold stars with their names, and the new ⭐ button shows only them. City pages list them too.
- **It takes two to name a display.** A display's name stays hidden until someone else confirms it by tapping "I see this display too", so nobody can put a name on a neighbor's house. Homes never get a name.
- **Dates and hours.** Display cards can show the season and the hours, like Nov 27 to Jan 3, 6 to 10 PM. Before opening night a display's star looks pale and its card says when it starts, and after its last night it says it's done for the season.
- **Jacksonville's shows are already on the map.** ZOOLights at the Jacksonville Zoo, Glowing Gardens, Deck the Chairs, Nights of Lights, Blackhawk Bluff Lights and Wizlights are there with their dates.

### v2.3 · November 22, 2026 · Let's go Christmas light hunting

- **Opens on the whole country.** The map now starts zoomed out so you can see every glowing Hot Zone, with a hint to pinch in or tap 📍 Lights near me. It only asks where you are when you tap that. Shared links still open right on their area.
- **A new tagline.** Link previews and the text that goes with Share now lead with "Let's go Christmas light hunting!"
- **City pages and How it works.** Each of 61 US cities has its own page with this season's totals and a link straight into the map, and a new How it works page answers the usual questions. Both are a tap away under the Santa hat, and they help search engines and AI assistants find and recommend HoHoHomes.
- **A lit house icon.** The browser tab and home-screen icon is now a little cream house with red, green, gold and blue bulbs along the roof. In Firefox the bulbs twinkle right in the tab.
- **Twinkling welcome lights.** The string of lights on the welcome card now twinkles bulb by bulb, and still glows softly for people who turn on Reduce Motion.

### v2.2 · November 22, 2026 · A warmer welcome

- **A welcome card.** Your first visit opens a short card that says what HoHoHomes is, with three quick steps and one button: Show me the lights.
- **Add it to your home screen.** On an iPhone the welcome card shows how, and on Android there's an Add to Home Screen button. From there HoHoHomes opens full screen with its own icon, like an app.
- **Scout badges.** Tap 🏅 for eight badges to earn, from 🕯️ First Light for your first house to 🎁 Twelve Nights of Lights for going out spotting on twelve different nights. Progress stays on your phone, with no sign-up, and starts fresh each season.
- **Everything in one dock.** The top is now one slim bar with the name, the house count and a few small buttons. Everything for adding a house sits in one dock at the bottom, under a string of fairy lights, so the map gets the whole middle of the screen.
- **A jingle bell.** The sound button is a little gold bell that rings when sound is on and dims when it's muted.
- **A Santa hat.** Tap the small Santa hat to see who made HoHoHomes and the map credits.

### v2.1 · November 22, 2026 · Made for texting

- **Links that look like Christmas.** Text a HoHoHomes link and it now shows a picture card of twinkling lights instead of a plain gray bubble, with a little lights icon to match.
- **A Share button.** It sits next to the address box, so nobody has to type the address (I learned that one the hard way: hohohome.app without the S isn't ours).
- **Share a neighborhood, not a house.** Zoomed in, Share sends the area you're looking at, rounded to about a kilometer, never a single home. The preview only gives totals, like 14 houses lit near San Marco, and skips the count entirely when only a house or two are nearby.

### v2.0 · November 21, 2026 · Lights across the USA

- **The whole country.** HoHoHomes isn't just Jacksonville anymore. Drop a pin anywhere in the US: the lower 48, Alaska, Hawaii and Puerto Rico.
- **A national map.** Zoomed all the way out, every city with lights glows with its count, like Jacksonville • 16 houses • 1 🤩. Tap one to fly in.
- **Starts where you are.** The map opens on your city, or on the whole country if it can't tell where you are. Address search works anywhere in the US.
- **Built to grow.** Houses are now stored city by city, so a busy night in one town never slows down another, and your phone only loads the area you're looking at.

### v1.4 · November 21, 2026 · Worth the drive

- **Call out the epic ones.** Every house now has a 🤩 Worth the Drive button. Three votes and it becomes a Showstopper: a bigger light with a slow golden starburst, a badge on its card, and a count on its neighborhood, like San Marco • 12 houses • 2 🤩.
- **Showstoppers only.** Tap 🤩 in the header to see just the Showstoppers when you're planning a drive.
- **No grades.** Votes only ever add. Every other house keeps its twinkle, and the old one-to-three star ratings are gone, because a modest strand of lights on a porch deserves a spot on the map too.

### v1.3 · November 21, 2026 · Starts where you are

- **Opens on your neighborhood.** The map now starts on your part of Jacksonville instead of the whole city. If you've let it use your location before, it opens right on your street; otherwise it uses a rough guess from your connection, with no prompt and nothing saved. From out of town, you still land on Jacksonville.

### v1.2 · November 21, 2026 · A fresh map every season

- **Removing houses.** I can now take a house off the map straight from its card, for the ones that were dropped by mistake or went dark for good.
- **A new map every January 15.** The map starts empty each season, and last season's houses are kept as a saved archive instead of lingering into next year.

### v1.1 · November 21, 2026 · Lights that twinkle

- **One tap, really.** "I see lights here" drops and saves the pin right away and snaps it onto the nearest house. Undo and Adjust Location sit right below it, big enough to hit from a passenger seat.
- **Vibe tags.** Tag a house 🎶 Music Sync, 🎈 Inflatable Jungle, ✨ Clark Griswold or 🕯️ Classic & Cozy. Anyone who taps the house sees them.
- **Lit Tonight.** Every house shows when it was last confirmed. Houses nobody has vouched for in 72 hours dim until someone taps Lit Tonight ✨.
- **Fairy lights.** Houses are now warm-white and colored lights that twinkle out of step, so a street looks like a string of lights. New pins switch on with a golden glow, a little buzz and an optional chime.
- **Hot Zones.** Zoomed out, houses gather into glowing halos named for the neighborhood. Tap one to fly in.
- **Saves that stick.** Tapping things quickly could fail with "Busy right now, try again." Every save is now its own numbered version, so two people tapping at once can't trip over each other.
- **Snow and glass.** A little snow falls in the header card, and everything floating over the map got a frosted-glass look. The bottom buttons no longer cover the map credits.

### v1.0 · November 21, 2026 · First lights

- A map of Christmas lights around Jacksonville. A heat map of glowing streets zoomed out, a dot for each house zoomed in.
- Add a house with one tap, by tapping the map or by address. Optional 1 to 3 star "how wow" rating and a short note.
- Live at hohohomes.app.
