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
          imageSrc='/sa-about.avif' 
          href='/about' 
          newTab={false}
          priority={true}
        />

        <ComicPanel 
          className="col-span-1 md:row-span-2" 
          imageSrc="/projects/ballbot-tall.avif" 
          title="Projects" 
          titlePosition='bottom-right' 
          href="/projects" 
          newTab={false}
          priority={true}
        />

        <ComicPanel
          className='col-span-2 row-span-1'
          imageSrc="/sa-intro.avif"
          titlePosition="bottom-right"
          childrenClassName="pt-12 px-8"
          imagePosition="100% 40%"
          title='Before my PhD, I led hardware and software for the Open-Source Leg, now used by more than 30 research groups worldwide.'
          priority={true}
        >
        </ComicPanel>

        <ComicPanel imageSrc="/sa-publications.avif" title='Publications' titlePosition='bottom-right' href="/publications" newTab={false}/>

        <ComicPanel imageSrc="/sa-articles.avif" title='Blog' titlePosition='bottom-right' href="/blog" newTab={false}/>
        <ComicPanel
             className="group-photo col-span-2 md:col-span-3 row-span-1"
             childrenClassName="!overflow-hidden"
             imageSrc="/sa-socials.avif"
             imagePosition="50% 50%"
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
