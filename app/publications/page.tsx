import ComicPanel from '@/components/ComicPanel'

const Publications = [
  {
    venue: 'IEEE/ASME Transactions on Mechatronics, 2025',
    title: 'A Compensated Open-Loop Impedance Controller Evaluated on the Second-Generation Open-Source Leg Prosthesis',
    authors: 'T Kevin Best, Gray C Thomas, Senthur R Ayyappan, Robert D Gregg, Elliott J Rouse',
    href: 'https://ieeexplore.ieee.org/abstract/document/10807510',
    imageSrc: '/publications/osl.avif',
    imagePosition: '0% 50%',
  },
  {
    venue: 'IEEE Sensors Journal, 2020',
    title: 'Quantitative Estimation of Dynamic Modulation in Impedance Controlled Remote Environment Sensing',
    authors: 'Srikar A, Vijay Kumar P, Senthur Raj, and Asokan T.',
    href: 'https://ieeexplore.ieee.org/document/9279234',
    imageSrc: '/publications/teleoperation.avif',
    imagePosition: '0% 50%',
  },
  {
    venue: 'IEEE International Conference on Robotics and Automation (ICRA), Paris, 2020',
    title: 'Ibex: A reconfigurable ground vehicle with adaptive terrain navigation capability',
    authors: 'Senthur Raj, Manu Aatitya R P, Jack Samuel S, J Veejay Karthik and Ezhilarasi D',
    href: 'https://ieeexplore.ieee.org/document/9196571',
    imageSrc: '/publications/ibex.avif',
  },
  {
    venue: 'IFAC Conference on Advances in Control and Optimization of Dynamical Systems (ACODS), Chennai, 2020',
    title: 'Parameter Determination Technique for Impedance Control of Interactive Robots Using Transformation Matrices',
    authors: 'Srikar A., Senthur Raj, Vijay Kumar P., Asokan T.',
    href: 'https://www.sciencedirect.com/science/article/pii/S2405896320300525',
    imageSrc: '/publications/iitm.avif',
  },
  {
    venue: 'International Conference on Advances in Robotics (AIR), Chennai, 2019',
    title: 'Dynamic Modulation of Human Interactive Robots using Impedance Control',
    authors: 'Srikar A., Senthur Raj, Vijay Kumar P., Asokan T',
    href: 'https://dl.acm.org/doi/10.1145/3352593.3352597',
    imageSrc: '/publications/air.avif',
    imagePosition: '0% 10%'
  }
]

export const metadata = {
    title: 'Publications',
    description: 'Read my publications',
  }

  export default function Page() {
    return (
      <div className="comic grid grid-cols-1 gap-2 h-full">
        {Publications.map((publication) => (
          <ComicPanel
            key={publication.href}
            className="publication-panel h-full"
            title={publication.venue}
            titlePosition="top-right"
            caption={
              <>
                <p className="publication-title">{publication.title}</p>
                <p className="publication-authors">{publication.authors}</p>
              </>
            }
            href={publication.href}
            imageSrc={publication.imageSrc}
            imagePosition={publication.imagePosition}
          />
        ))}
      </div>
    )
  }
