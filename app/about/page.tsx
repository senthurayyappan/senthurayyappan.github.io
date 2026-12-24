import Image from 'next/image'
import Link from 'next/link'
import ComicPanel from '@/components/ComicPanel'

export const metadata = {
  title: 'About',
  description: 'About Senthur Raj Ayyappan',
}

export default function Page() {
  return (
    <div className="comic grid grid-cols-2 md:grid-cols-3 gap-2 grid-rows-[minmax(200px,1fr)_minmax(200px,1fr)_auto_auto]">
      {/* Header Panel */}    
      <ComicPanel title="Senthur Ayyappan" description="PhD Student @ Neurobionics Lab, U-M" className='col-span-2 row-span-2' titlePosition='bottom-right' imageSrc='/about/sa-header.avif' subject={[0.74, 0.3]} />

      <ComicPanel
        className="col-span-2 md:col-span-1 row-span-2 h-full" 
        title="Project Lead @ Open-Source Leg"
        imageSrc='/about/sa-main.avif'
        subject={[0.45, 0.28]}
        titlePosition="top-right"
        href='https://www.opensourceleg.org/'
        description='An end-to-end open-source platform that makes prosthetics research more accessible.'
      />

      <ComicPanel className="col-span-2 md:col-span-3">
        <div className="about-copy">
          <p>
            I&rsquo;m a PhD student in Robotics at the University of Michigan,
            working with Professor Elliott Rouse in the Neurobionics Lab. I study
            robot codesign, in which a robot&rsquo;s mechanical design and control
            policy are optimized together in simulation. From 2021 to 2025, I led
            the development of the Open-Source Leg ecosystem, which is a powered
            prosthetic leg platform that researchers can build from open designs
            and use to test their own control strategies. I designed the
            leg&rsquo;s second-generation hardware and built its software stack. More than 30 research groups worldwide now
            use the platform. In 2024, I consulted for the Robotics and AI
            Institute on the codesign of the Ultra Mobility Vehicle, a
            self-balancing robotic motorbike, and built tools that turn CAD
            assemblies into simulation models. I first got into robotics as an
            undergraduate at NIT Trichy in India, where I studied Production
            Engineering with a minor in Computer Science and led a student-run
            robotics club. During those years, I interned at IIT Madras,
            developing controllers for a teleoperated surgical robot, and at DRDO,
            modeling a powered lower-limb exoskeleton that introduced me to
            wearable robotics.
          </p>
          <div className="about-affiliations" aria-label="Affiliations">
            <div className="about-affiliations-logos">
              {gymBadges.map((badge) => (
                <Link
                  key={badge.alt}
                  href={badge.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={badge.alt}
                  className={`about-affiliation-link ${badge.alt === 'NSF' ? 'about-affiliation-link--nsf' : ''}`}
                >
                  <Image src={badge.src} alt="" width={52} height={52} />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </ComicPanel>

      <div className="about-experience col-span-2 md:col-span-3 grid grid-cols-1 gap-4 md:grid-cols-3 md:grid-rows-2 md:gap-[22px]">
        <ComicPanel
          className="h-full md:col-start-1 md:row-start-1"
          title="Research Intern @ DRDO | DEBEL"
          imageSrc='/about/exo.avif'
          subject={[0.62, 0.32]}
          titlePosition="top-right"
          href='https://www.drdo.gov.in/drdo/labs-and-establishments/defence-bio-engineering-electro-medical-laboratory-debel'
          description='Worked on 2D modeling and simulation of a lower-limb powered exoskeleton'
        />

        <ComicPanel
          className="h-full md:col-start-1 md:row-start-2"
          title="Research Intern @ IIT Madras"
          imageSrc='/about/iitm.avif'
          subject={[0.74, 0.52]}
          titlePosition="top-right"
          href='https://ed.iitm.ac.in/~robotics_lab/index.html'
          description='Developed a transformation-based approach to determine impedance parameters for teleoperated surgical robots'
        />

        <ComicPanel
          className="h-full md:col-start-2 md:row-start-1 md:col-span-2 md:row-span-2"
          title="Consultant @ Robotics and AI Institute"
          titlePosition="top-right"
          imageSrc='/about/rai.avif'
          subject={[0.5, 0.28]}
          href='https://rai-inst.com/'
          description='Worked on co-design of the next-generation Ultra-Mobility Vehicle (UMV)'
        />

        <ComicPanel
          className="h-full md:col-span-3"
          title="Team Lead @ Spider Tronix, NITT"
          imageSrc='/about/spider.avif'
          subject={[0.5, 0.55]}
          imagePosition='50% 40%'
          titlePosition="top-right"
          href='https://spider.nitt.edu/'
          description='Led a team of around 30 self-motivated undergraduate students working on various robotics and machine learning projects'
        />
      </div>
      
      {/* Education Panel */}
      <ComicPanel 
        className="col-span-2 h-full" 
        title="CGPA: 8.44/10.0" 
        titlePosition="top-right"
        description='BTech in Production Engineering with a minor degree in CS'
        imageSrc='/about/nitt.avif'
        subject={[0.47, 0.28]}
        imagePosition='0% 0%'
        href='https://www.nitt.edu/home/academics/departments/prod/'
      />
      
      <ComicPanel className="col-span-1" imageSrc="/projects/ballbot-tall.avif" title="Projects" titlePosition='bottom-right' href="/projects" newTab={false}/>

      <ComicPanel className='row-span-1' imageSrc="/sa-publications.avif" title="Publications" titlePosition='bottom-right' href="/publications" newTab={false}/>
      
      <ComicPanel 
        className="col-span-2" 
        title="Skills" 
        titlePosition="bottom-right"
        childrenClassName="p-6 md:p-12"
        imageSrc='/backgrounds/radial-lines.jpg'
      >
        <div className='flex flex-col gap-2'>
          <p className='sketch-box bg-white p-2 text-black'><span className="font-bold">Languages:</span> Python, C++, Rust (Novice), JS, TSX, Bash</p>
          <p className='sketch-box bg-white p-2 text-black'><span className="font-bold">Simulation:</span> Gazebo, MuJoCo, V-REP (now CoppeliaSim)</p>
          <p className='sketch-box bg-white p-2 text-black'><span className="font-bold">Design:</span> Onshape, Solidworks, Fusion360, Blender</p>
        </div>
      </ComicPanel>
    </div>
  )
}

const gymBadges = [
  { href: 'https://www.nitt.edu/', src: '/nitt.png', alt: 'NIT Trichy' },
  { href: 'https://www.iitm.ac.in/', src: '/iitm.png', alt: 'IIT Madras' },
  { href: 'https://www.drdo.gov.in/', src: '/drdo.png', alt: 'DRDO' },
  { href: 'https://www.nsf.gov/', src: '/nsf.png', alt: 'NSF' },
  { href: 'https://robotics.umich.edu/', src: '/mrobotics.png', alt: 'Michigan Robotics' },
  { href: 'https://www.rai-inst.com/', src: '/rai.jpg', alt: 'Robotics and AI Institute' },
]
