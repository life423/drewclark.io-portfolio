import { LuMail } from 'react-icons/lu'
import '../styles/pages/about.css'

export default function AboutPage() {
    return (
        <article className='about-page' aria-labelledby='about-title'>
            <div className='about-layout'>
                <header className='about-intro'>
                    <p className='about-eyebrow'>About me</p>
                    <h1 id='about-title' className='about-title'>
                        Hi, I’m <span className='portfolio-heading-gradient'>Drew.</span>
                    </h1>
                    <p className='about-lede'>
                        I build things I’m curious about. Then I keep going <strong>until they’re useful.</strong>
                    </p>
                </header>

                <figure className='about-portrait'>
                    <img
                        src='/images/drew-clark-480.webp'
                        srcSet='/images/drew-clark-480.webp 480w, /images/drew-clark-800.webp 800w'
                        sizes='(min-width: 60rem) 360px, (min-width: 48rem) 288px, (min-width: 25rem) 360px, calc(100vw - 2rem)'
                        width='800'
                        height='800'
                        alt='Portrait of Drew Clark'
                        decoding='async'
                        fetchpriority='high'
                    />
                </figure>

                <div className='about-story'>
                    <p>
                        I’m happiest somewhere between “I wonder if…” and “oh, that’s why.”
                        Give me a strange idea or a stubborn problem and I’ll want to look under the hood.
                    </p>
                    <p>
                        Sometimes that curiosity turns into a multiplayer world you can jump straight into.
                        Sometimes it means teaching virtual tadpoles to find food. So yes,
                        “how are the tadpoles doing?” is a perfectly reasonable question to ask me.
                    </p>
                    <p>
                        The projects change. The part I care about stays the same: making something that
                        works well for the person using it. Clear choices, thoughtful details, and a little
                        less friction. I like software that feels friendly before you’ve read the instructions.
                    </p>
                </div>

                <div className='about-contact'>
                    <p>
                        Take a look around. And if you have a question, an unfinished idea, or a wonderfully specific problem,
                        I’d love to hear it.
                    </p>
                    <div className='about-actions'>
                        <a className='about-action about-action--primary' href='/#projects'>Explore my projects</a>
                        <a className='about-action about-action--secondary' href='mailto:drew@drewclark.io'>
                            <LuMail className='about-action__icon' aria-hidden='true' />
                            Say hello by email
                        </a>
                    </div>
                </div>
            </div>
        </article>
    )
}
