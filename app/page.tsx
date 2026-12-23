import RecentUpdates from '@/components/RecentUpdates'
import ComicPanel from '@/components/ComicPanel'
import { GitHubIcon, InstagramIcon, LinkedInIcon } from '@/components/SocialIcons'

export default function Page() {
  return (
    <>
      <div className="comic grid grid-cols-2 md:grid-cols-3 gap-2 grid-rows-[minmax(200px,1fr)_minmax(200px,1fr)_auto_auto]">
        <ComicPanel
          className="col-span-2 row-span-2"
          priority={true}
        >
          <RecentUpdates />
        </ComicPanel>

        <ComicPanel 
          title="About" 
          className='col-span-1 row-span-2' 
          titlePosition='bottom-right' 
          imageSrc='/sa-about.jpg' 
          href='/about' 
          newTab={false}
          priority={true}
        />

        <ComicPanel 
          className="col-span-1 md:row-span-2" 
          imageSrc="/projects/ballbot-main.jpg" 
          title="Projects" 
          titlePosition='bottom-right' 
          href="/projects" 
          newTab={false}
          priority={true}
        />

        <ComicPanel
          className='col-span-2 row-span-1'
          imageSrc="/sa-intro.jpg"
          titlePosition="bottom-right"
          childrenClassName="pt-12 px-8"
          imagePosition="0% 40%"
          title='Before starting my PhD, I led the Open-Source Leg hardware and software ecosystem—now used by more than 25 research groups worldwide.'
          priority={true}
        >
        </ComicPanel>

        <ComicPanel imageSrc="/sa-publications.jpg" href="/publications" newTab={false}>
          <p className="speech" style={{ position: 'absolute', top: '5%', right: '5%' }}>
            Publications
          </p>
        </ComicPanel>

        <ComicPanel imageSrc="/sa-articles.jpg" title='Blog' titlePosition='bottom-right' href="/blog" newTab={false}/>
        <ComicPanel
             className="group-photo col-span-2 md:col-span-3 row-span-1"
             childrenClassName="!overflow-hidden"
             imageSrc="/sa-socials.jpg"
             imagePosition="50% 67%"
        >
          <div className="text bottom-left panel-socials">
            <a className="sa-mark" data-sa-mark="circle" data-sa-trigger="interaction" href="https://github.com/senthurayyappan" target="_blank" rel="noopener noreferrer" aria-label="GitHub"><GitHubIcon /></a>
            <a className="sa-mark" data-sa-mark="circle" data-sa-trigger="interaction" href="https://www.linkedin.com/in/imsenthur/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn"><LinkedInIcon /></a>
            <a className="sa-mark" data-sa-mark="circle" data-sa-trigger="interaction" href="https://www.instagram.com/senthurayyappan/" target="_blank" rel="noopener noreferrer" aria-label="Instagram"><InstagramIcon /></a>
          </div>
        </ComicPanel>
      </div>
    </>
  )
}
