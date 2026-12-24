import ComicPanel from '@/components/ComicPanel'
import Image from 'next/image'

interface Project {
  title: string
  /** The year it started, or was published */
  year: number
  description: string
  href: string
  imageSrc: string
  imagePosition?: string
  /** The point in the picture its speech bubble comes from */
  subject: [number, number]
  className: string
}

const Projects: Project[] = [
  {
    title: 'Open-Source Leg',
    year: 2021,
    description: 'An end-to-end open-source powered robotic leg for prosthetics research',
    href: 'https://opensourceleg.org/',
    imageSrc: '/projects/osl-v2.avif',
    subject: [0.6, 0.38],
    className: 'col-span-2 row-span-2'
  },
  {
    title: 'onshape-robotics-toolkit',
    year: 2024,
    description: 'A python library to facilitate interaction with Onshape\'s REST API and to export CAD assemblies to URDF/MJCFs',
    href: 'https://github.com/neurobionics/onshape-robotics-toolkit',
    imageSrc: '/about/rai.avif',
    subject: [0.5, 0.28],
    className: 'col-span-1 row-span-2'
  },
  {
    title: 'anton',
    year: 2020,
    description: 'An open-source generative design framework built with Python, Taichi, and Blender',
    href: 'https://github.com/senthurayyappan/anton',
    imageSrc: '/projects/anton.avif',
    subject: [0.58, 0.43],
    className: 'col-span-1 row-span-1'
  },     
  {
    title: 'robot-ci',
    year: 2021,
    description: 'A CI/CD tool to build an up-to-date operating system/image for single board computers that can be used headless/GUI-less to control autonomous / remote robotic systems.',
    href: 'https://github.com/neurobionics/robot-ci',
    imageSrc: '/projects/robot-ci.avif',
    subject: [0.58, 0.66],
    imagePosition: 'top center',
    className: 'col-span-2 row-span-1'
  },
  {
    title: 'ROB311',
    year: 2022,
    description: 'A robot with 3 wheels that can balance on top of a basketball for the inaugural Robotics Undergraduate Curriculum at Michigan Robotics.',
    href: 'https://github.com/michiganrobotics/rob311',
    imageSrc: '/projects/ballbot-main.avif',
    subject: [0.42, 0.42],
    className: 'col-span-2 row-span-2'
  },   
  {
    title: 'simscope',
    year: 2026,
    description: 'A viewer to browse, compare and annotate robot simulation rollouts from MuJoCo or Isaac Lab in the browser',
    href: 'https://github.com/senthurayyappan/simscope',
    imageSrc: '/projects/simscope.avif',
    subject: [0.68, 0.55],
    className: 'col-span-1 row-span-1'
  },
  {
    title: 'mkdeck',
    year: 2026,
    description: 'A Python package that turns Markdown or Python into HTML slide decks with math and robot simulation playback',
    href: 'https://github.com/senthurayyappan/mkdeck',
    imageSrc: '/projects/mkdeck.avif',
    subject: [0.4, 0.6],
    className: 'col-span-1 row-span-1'
  },
  {
    title: 'oslsim',
    year: 2020,
    description: 'A ROS package that provides the necessary interfaces to simulate the Open-source leg (OSL) in Gazebo',
    href: 'https://github.com/senthurayyappan/oslsim',
    imageSrc: '/projects/oslsim.avif',
    subject: [0.32, 0.5],
    className: 'col-span-1 row-span-1'
  },
  {
    title: 'import-G-code',
    year: 2020,
    description: 'Imports G-code files into Blender 2.80+ as a collection of layers which can then be animated or exported',
    href: 'https://github.com/senthurayyappan/import-G-code',
    imageSrc: '/projects/gcode.avif',
    subject: [0.42, 0.66],
    className: 'col-span-1 row-span-1'
  },
  {
    title: 'ibex',
    year: 2020,
    description: 'Robot with a dynamic wheelbase and an adaptive thrust based friction optimization mechanism',
    href: 'https://ieeexplore.ieee.org/document/9196571',
    imageSrc: '/projects/ibex.avif',
    subject: [0.55, 0.43],
    className: 'col-span-1 row-span-1'
  },
  {
    title: 'arboc',
    year: 2017,
    description: 'A garden variety hyper-redundant underwater snake robot',
    href: 'https://github.com/senthurayyappan/Arboc',
    imageSrc: '/projects/arboc.avif',
    subject: [0.37, 0.25],
    className: 'col-span-2 row-span-1'
  },
  {
    title: 'residual-limb-scanner',
    year: 2020,
    description: 'A Windows app for scanning the residual limb of an amputee with a Kinect',
    href: 'https://github.com/senthurayyappan/residual-limb-scanner',
    imageSrc: '/projects/residual-limb-scanner.avif',
    subject: [0.47, 0.42],
    className: 'col-span-1 row-span-1'
  },
  {
    title: 'blendmsh',
    year: 2020,
    description: 'A bridge between Blender 2.80+ and Gmsh, a fast and light 3D finite element mesh generator',
    href: 'https://github.com/senthurayyappan/blendmsh',
    imageSrc: '/projects/blendmsh.avif',
    subject: [0.5, 0.62],
    className: 'col-span-1 row-span-1'
  },
  {
    title: 'uw_dynamics',
    year: 2018,
    description: 'A Gazebo package to simulate underwater biomimetic robots',
    href: 'https://github.com/senthurayyappan/uw_dynamics',
    imageSrc: '/projects/uw-dynamics.avif',
    subject: [0.5, 0.46],
    className: 'col-span-1 row-span-1'
  },
]
export const metadata = {
    title: 'Projects',
    description: 'Look at my projects',
  }

  export default function Page() {
    return (       
        <div className="comic grid grid-flow-dense grid-cols-2 md:grid-cols-3 gap-2 grid-rows-[minmax(200px,1fr)_minmax(200px,1fr)_auto_auto]">
          {Projects.map((project) => (
            <ComicPanel 
              key={project.href}
              title={`${project.title}, ${project.year}`}
              titlePosition='top-right'
              description={project.description}
              href={project.href}
              imageSrc={project.imageSrc}
              imagePosition={project.imagePosition}
              subject={project.subject}
              className={project.className}
            />
          ))}
          <ComicPanel 
            className="col-span-1" 
            childrenClassName="p-6 md:p-12"
            imageSrc='/backgrounds/radial-lines.jpg'
            href='https://github.com/senthurayyappan'
          >
            <div className='flex flex-col gap-4 items-center'>
              <span className='sketch-box text-2xl bg-white p-2 ps-4 pb-4 font-bold text-[var(--sa-red)]'>For more projects, check out my GitHub profile :)</span>
              <Image src='/icons/github.png' alt='GitHub' width={100} height={100} />
            </div>
          </ComicPanel>          
        </div>
    )
  }
