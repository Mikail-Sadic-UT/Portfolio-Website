import type { ProjectGroup } from "@/app/projects/types";
import aclLocalization from "@/app/projects/acl-localization.webp";
import aclNode from "@/app/projects/acl-node.webp";

export const internships: ProjectGroup = {
  name: "Internships",
  chapter: "DLC",
  projects: [
    {
      title: "P12 BMC Board Emulation",
      slug: "p12-bmc",
      date: "Summer 2026",
      subtitle: "IBM · Firmware",
      summary: "Booting and debugging IBM’s POWER12 firmware in QEMU.",
      paragraphs: [
        "The BMC is a small computer inside a server that looks after the rest of it. It handles things like power, temps and starting up the main processors. At IBM I got the one for POWER12 running in QEMU, which pretends to be the hardware in software, so the firmware can be booted and debugged without a real board.",
        "The team already had a simulator for this, but booting and debugging in QEMU would turn out to be a lot faster. A lot of the job was building the firmware with Yocto, booting it, seeing where it got stuck, and working out whether the problem was in the firmware, the kernel or the emulated hardware.",
        "I added the pieces that were missing, like the storage controller, the power sequencer and the link to the main processors, until it booted all the way to a login prompt and reached the state [BMC Ready] on its own.",
      ],
      links: {
        "Patch series": "https://lore.kernel.org/qemu-devel/20260813193040.669533-1-mikail.sadic@ibm.com/",
        "I2C fix": "https://gitlab.com/qemu-project/qemu/-/commit/1a3f10bf9720ff5f902af848ef598385bcfd731a",
      },
      sections: [
        {
          title: "Getting it to boot",
          paragraphs: [
            "The bug that got me early on was just getting the thing to boot. The kernel would start up fine, but right around when it handed off to user space, where you’d normally see all the [ OK ] messages scroll by, everything slowed to a crawl and it never reached a login prompt.",
            "I had a feeling it was an interrupt problem, but no proof. Then I noticed that each console message was taking almost exactly 10.24 seconds. A number that consistent looked like a power-of-two timeout, as if the console was waiting on an interrupt that never came and only moved on once it gave up.",
            "That led me to a bug in the kernel’s interrupt driver for the BMC chip. The chip has two kinds of interrupt controller. One gives each device its own line, and the other shares a single line between up to 32 of them. The driver only really handled the shared kind, and used that same code for both.",
            "It was already fixed in the 6.18 kernel, which handles the two separately. The move to that was in the works anyway, so I did the update myself and built everything else on top of it.",
          ],
        },
        {
          title: "The patches",
          paragraphs: ["Once it was booting, I sent the work to QEMU as seven patches. Here’s roughly what each one does."],
          items: [
            ["1. Shared processor link code", "IBM’s BMCs talk to the main processors over a link called FSI. QEMU already had a model of the part on the other end, called a CFAM, but only an older kind. I pulled the common parts out into a base that any version can build on, where each one just fills in its own layout and features. The old one still works exactly the same."],
            ["2. The P12 version", "This adds the kind P12 uses, the CFAM-S, on top of that base. It has its own table that tells the firmware what’s inside it, and a mailbox, which is a small set of registers both sides can use to pass data. It also shows up at four different addresses, so the firmware reaches the same registers whether it’s still scanning the link or already using it."],
            ["3. Hooking up the link", "The BMC’s chip has two FSI controllers, but QEMU’s version of the chip didn’t include them. This one is only 18 lines. It creates both and puts them in the memory map, which is what lets the firmware reach everything from the first two patches."],
            ["4. Power sequencer", "The real board has a chip that turns on 24 power rails in the right order, and the firmware checks it to see what state the power is in. I wrote a model of it from scratch. It covers all 24 rails, plus the commands specific to that chip that Linux uses to work out what it’s talking to. This is also the one that turned up the I2C bug below."],
            ["5. Storage fixes", "The board keeps its main filesystem on UFS, the same kind of flash storage phones use. QEMU only supported 4096-byte blocks, but our image was laid out for 512, so I made that a setting. I also fixed what happens when Linux checks for a drive that isn’t there. It used to get an error, and now it gets a proper “nothing here” answer, so it can tell a missing drive from a broken one."],
            ["6. Storage controller", "This adds the BMC chip’s own UFS controller. QEMU already had most of the logic, so this mainly connects it to the chip’s memory and interrupts and attaches the drive. It also reports the right version. QEMU’s default says 4.1, but the real one is 2.0, and the mismatch made U-Boot and Linux try startup steps that didn’t apply."],
            ["7. The board itself", "This one ties it all together into a machine you can start in QEMU. It sets up the flash that holds U-Boot and the kernel, the UFS drive, three Ethernet ports, and all the smaller parts on the I2C buses, like EEPROMs, temperature sensors, LEDs and the power sequencer. The main EEPROMs come filled in with the info the firmware uses to work out which system it’s on. I also wrote up how to boot it in QEMU’s docs."],
          ],
        },
        {
          title: "The I2C bug",
          paragraphs: [
            "While I was working on the power sequencer, its Linux driver kept failing to recognize it. The driver asks the chip for its name, and the first byte of the reply says how long the name is. Linux was reading that length from a register QEMU never updated, so it always got the wrong number.",
            "I tracked it down and sent in a fix. Jamin Lin from ASPEED, who make the BMC chip, checked it against the datasheet and pointed out that mine updated the register in a mode where the real chip wouldn’t. That matters, since a driver could then work in QEMU and fail on a real board.",
            "Jamin wrote a new version that matched the hardware. I tested it with the power sequencer and spotted that one of the transfer modes was still being missed, which went into the next version. That one is now part of QEMU.",
          ],
        },
      ],
    },
    {
      title: "Underwater Acoustic Livestream",
      slug: "acoustic-livestream",
      date: "2025–2026",
      subtitle: "Applied Research Labs",
      summary: "A pair of wireless recorders that helped us locate sounds in Lake Travis & beyond.",
      image: aclNode,
      paragraphs: [
        "Underwater recorders usually get dropped off and picked up months later, and nobody hears anything until then. We built ones that stream live from anywhere with a view of the sky. Each one has four underwater microphones, runs on solar and battery power, and sends its audio to a cloud server over Starlink.",
        "I mainly worked on the whole recording system, so everything on the recorders and the server. I set up the architecture, put the parts together, wrote the code and got it all running.",
        "Rob Taylor was my manager and mentor, and did most of the data and analysis side, along with the early project setup. Chandana Dubakula was my apprentice and helped a lot with the scripts, code and ideas. Mike Lee wrote the basics of the recording code, which gave me a good foundation to work from. Thomas Jerome helped Rob with the data and pitched good ideas.",
        "We’ve written it up as a paper and are working on publishing it in the IEEE Journal of Oceanic Engineering.",
        "After the internship I continued working on it part-time, upgrading it to be more powerful and useful going forward. More on that below.",
      ],
      parts: [
        {
          title: "How it works",
          sections: [
            {
              title: "The pipeline",
              paragraphs: [
                "On each recorder, a mini PC runs Python code that collects the audio, timestamps it and queues it up to send. Every five seconds, another 2 MB chunk goes out over Starlink. The server turns those into WAV files and puts them on a website, where we can check on the recorders and grab the audio.",
                "It’s all on a private network, through the Tailscale VPN, so it’s secure, and we can start and stop recordings or push new code without driving out to the recorder.",
                "Power was the other big thing to plan around. Everything is running on batteries, and extended periods of low sunlight or high power usage would make the project, well, not very useful. Each recorder uses about 30 W, and roughly 25 W of that is just the Starlink dish. On a sunny day, two solar panels about break even. We were able to optimize it so that, barring a long stretch of low sunlight, the system could run indefinitely.",
              ],
              diagram: "acl",
            },
            {
              title: "Keeping the clocks together",
              paragraphs: [
                "To work out where a sound came from, you compare when it reached each recorder. Sound covers about 15 m of water in 10 ms, so even a small clock error throws the answer off, and normal computer clocks can drift by over a second a day.",
                "We fixed that with GPS. The Starlink dish gives each mini PC the time to within about 10 ms, and a GPS clock drives the audio sampling directly and starts each recording right on the second. That keeps the two recorders within 20 µs of each other, which is a single audio sample. (It’s probably even closer, but we never tested it, since anything smaller than one sample would be undetectable.)",
                "To check it, we put a microphone from each recorder side by side on the pavement and clanked a piece of metal next to them. The sound showed up at the same moment in both streams even though both nodes were completely disconnected from each other and streaming/timestamping what they heard.",
              ],
            },
          ],
        },
        {
          title: "Lake Travis test",
          defaultSelected: true,
          diagram: "localization",
          paragraphs: [
            "For the real test, we put the recorders on two barges on Lake Travis, about 170 m apart, and played a sound underwater. Using only the streamed audio, we were able to locate it to within about 2 m.",
          ],
          figure: {
            image: aclLocalization,
            alt: "Three heat maps of the test area. The direction map times the arrival time map gives a combined map that peaks at the source.",
            caption: "Finding the sound. The direction it came from at each recorder (left) and the difference in arrival time (middle) combine into one location (right). The red X is where it really was.",
          },
          sections: [
            {
              title: "How we located the sound",
              paragraphs: [
                "Beamforming gives us a direction from each barge. Each recorder has four hydrophones, and a sound from one direction reaches them in a slightly different order than a sound from another direction. We try different directions by shifting the four signals by the delays we'd expect for each one, then adding them together. When the direction is right, the same sound lines up across the channels and adds up more strongly. That's what gives each recorder a band of likely bearings in the left heat map.",
                "Time difference of arrival (TDOA) compares the same sound across the two barges. Because the recorders share a GPS time reference, we can tell which barge heard it first and by how much. Multiply that time difference by the speed of sound in water and you get how much closer the source was to one barge. Every position with that same distance difference fits the measurement, which gives us the curve in the middle heat map. If both barges hear it at the same time, the possible positions lie along the line halfway between them.",
                "We multiply the two maps so spots that fit both the bearings and the timing stand out. The brightest spot in the right heat map is our estimate. In the demo, drag the source to see the bearings rotate and the timing curve move with it.",
              ],
            },
          ],
        },
        {
          title: "Starbase launch",
          paragraphs: [
            "After my internship, I got called back to help use the system to record a SpaceX launch. The idea was to get time-aligned recordings of how the sound travels through the ground, water and air, and what effect it has on the environment.",
            "I spent Fridays in spring 2026 getting it ready. We added another recorder, and went from just hydrophones to also using a microphone for the air and a geophone, which picks up vibrations in the ground. I also made the code more robust, added features, and added cameras that could record and livestream alongside the audio.",
            "The launch was in the middle of the fall semester. The team went down to South Padre to set everything up, and I joined for the last couple of days to fix some last-minute bugs before liftoff and then watch it all happen. It all came together pretty well, and we ended up getting some really good data. Watching a rocket launch was also super sick.",
          ],
          note: "More on the launch recordings once the results are released.",
        },
      ],
    },
  ],
};
