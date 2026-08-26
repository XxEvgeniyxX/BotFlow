import { useState, useRef, ReactNode } from 'react';

import { ModalMedia } from '@/components/generalModalWindow/ModalMedia';
import { SvgIcon } from '@/components/ui/SvgIcon';
import { TabSwitcher } from '@/components/ui/TabSwitcher';
import { useMediaQuery, useModal } from '@/hooks';

import FlowGraph from './FlowGraph';
import classes from './MainPage.module.scss';

interface RoadmapItem {
  status: 'completed' | 'in-progress' | 'planned',
  text: string,
  type: 'frontend' | 'backend' ,
}

const tabs = [
    { id: "presentation", title: "Что это?" },
    { id: "tech", title: "Технологии" },
    { id: "guide", title: "Как использовать" },
    { id: "overview", title: "Overview" }
]
const roadmap: RoadmapItem[] = [
    { status: 'completed', text: 'Освоение библиотеки GramJs', type: 'backend' },
    { status: 'completed', text: 'Создание архитектуры для стабильной работы с Telegram через VPN', type: 'backend' },
    { status: 'completed', text: 'Интеграция с OpenAI для подключения ИИ агентов', type: 'backend' },
    { status: 'completed', text: 'Создание интерфейса приложения', type: 'frontend' },
    { status: 'completed', text: 'Адаптивная верстка', type: 'frontend' },
    { status: 'in-progress', text: 'Настройка CI/CD', type: 'frontend' },
    { status: 'planned', text: 'Переход на React Query', type: 'frontend' },
    { status: 'planned', text: 'Кэширование запросов', type: 'frontend' },
    { status: 'planned', text: 'Расширение и доработка функционала', type: 'backend' },
    { status: 'planned', text: 'Рсширение "штата" ИИ агентов для всеобъемлющего подхода к ведению каналов', type: 'backend' },
    { status: 'planned', text: 'Создание метрик/статистики', type: 'backend' },
];
const techStack = {
    frontend: ['React 19.1', 'TypeScript', 'SCSS', 'antd', 'CI/CD'],
    stateManagement: ['React Context', 'Zustand'],
    backend: ['Node.js', 'Express', 'GramJs', 'TypeScript'],
    ai: ['openai'],
};
const guideSteps = [
    {
        step: 1,
        title: 'Запуск серверной части',
        code: 'npm run dev',
        description: 'Скачай и запусти BotFlow.exe, или запусти проект в IDE',
    },
    {
        step: 2,
        title: 'Запуск клиентской части',
        description: 'Запусти проект в IDE',
        code: 'npm run dev',
        screenshot: './step2.png',
        imgStyles: {maxWidth: "300px"}
    },
    {
        step: 3,
        title: 'Telegram App configuration',
        description: 'Открой сайт https://my.telegram.org/, раздел API development tools, создай новый app',
        screenshot: './step3.png',
        imgStyles: {width: 'clamp(300px, 100%, 500px)'}
    },
    {
        step: 4,
        title: 'Добавление аккаунта',
        description: 'Вводи apiId apiHash и сканируй qr-код в аккаунте телеграма',
        screenshot: './step4.png',
        imgStyles: {width: 'clamp(300px, 100%, 500px)'}
    },
    {
        step: 5,
        title: 'Запуск бота',
        description: 'Нажимай кнопку "Войти в аккаунт" (может потребоваться VPN). Каналы, которые есть на аккаунте, автоматически добавятся в "Обработанные"',
    },
];
const photos = {
    settings: { src: "./settings.png", alt: "настройки" },
    schemes: { src: "./schemes.png", alt: "схемы" },
    channel: { src: "./channel.png", alt: "канал" },
    parsedChannel: { src: "./parsed channels.png", alt: "обработанные каналы" }
}
const video1_Description = (
    <div>
        <p style={{ margin: '0 0 6px 0', fontWeight: 600, fontSize: 20 }}>
            Одновременная работа на двух аккаунтах, 3 связки:
        </p>
        <ul style={{ margin: 0, paddingLeft: 20 }}>
        <li style={{ marginBottom: 4 }}>
            <strong>1-й аккаунт:</strong> Топор+ → Тестовый2, Риа Новости → Тестовый1
        </li>
        <li>
            <strong>2-й аккаунт:</strong> Прямой Эфир • Новости → Rayan test channel
        </li>
        </ul>
    </div>
);
const videos = {
    video1: {
        videoUrlScrip: 'https://go.screenpal.com/consumption/player_appearance/cOj2XgnvgMN/1.777778',
        videoUrlIframe: 'https://go.screenpal.com/player/cOj2XgnvgMN?ff=1&ahc=1&dcc=1&tl=1&bg=transparent&share=1&download=1&embed=1&cl=1',
        mediaCaptionElement: video1_Description ,
    },
    video2: {
        videoUrlScrip: 'https://go.screenpal.com/consumption/player_appearance/cOj2X7nvgLR/1.777778',
        videoUrlIframe: 'https://go.screenpal.com/player/cOj2X7nvgLR?ff=1&ahc=1&dcc=1&tl=1&bg=transparent&share=1&download=1&embed=1&cl=1',
        mediaCaptionString: 'Бот работал в течении 6 часов, после кончились бесплатные запросы к AI.',
    },
    video3: {
        videoUrlScrip: 'https://go.screenpal.com/consumption/player_appearance/cOjDitnv5hc/1.777778',
        videoUrlIframe: 'https://go.screenpal.com/player/cOjDitnv5hc?ff=1&ahc=1&dcc=1&tl=1&bg=transparent&share=1&download=1&embed=1&cl=1',
        mediaCaptionString: 'Обзор клиентской части приложения',
    },
}

export const MainPage = () => {
  const [activeTab, setActiveTab] = useState('presentation');
  const [selectedPhoto, setSelectedPhoto] = useState<keyof typeof photos | null>(null)
  const [selectedVideo, setSelectedVideo] = useState<keyof typeof videos | null>(null)
  const contentRef = useRef<HTMLDivElement>(null);

  const videoModal = useModal()
  const photoModal = useModal()
  const deviceMediaType = useMediaQuery()

  const closeVideo = () => {
    setSelectedVideo(null)
    videoModal.close()
  }
  const openVideo = (video: keyof typeof videos) => {
    setSelectedVideo(video)
    videoModal.open()
  }
  const closePhoto = () => {
    photoModal.close()
    setSelectedPhoto(null)
  }
  const openPhoto = (photo: keyof typeof photos) => {
    if (deviceMediaType === 'mobile_S' || deviceMediaType === "mobile_L") return
    setSelectedPhoto(photo)
    photoModal.open()
  }

  return (
    <>
    <div className={classes.wrapper}>
        <div className={classes.mainPage}>
        {/* Hero секция */}
        <header className={classes.hero}>
            <div className={classes.heroContent}>
            <h1 className={classes.title}>
                <span className={classes.highlight}>BotFlow</span>
            </h1>
            <p className={classes.subtitle}>
                Копируй посты из Telegram каналов, обрабатывай через ИИ и публикуй 
                в свои каналы. Автоматизация контент-менеджмента.
            </p>
            <div className={classes.stats}>
                <div className={classes.statItem}>
                <span className={classes.statNumber}>2</span>
                <span className={classes.statLabel}>ИИ агента</span>
                </div>
                <div className={classes.statItem}>
                <span className={classes.statNumber}>3</span>
                <span className={classes.statLabel}>Режима обработки</span>
                </div>
            </div>
            </div>
            <div className={classes.heroVisual}>
                <div className={classes.demoPreview}>
                    <div className={classes.previewHeader}>
                    <span className={classes.previewDot}></span>
                    <span className={classes.previewDot}></span>
                    <span className={classes.previewDot}></span>
                    </div>
                    <FlowGraph />
                </div>
            </div>
        </header>

        {/* Навигация по секциям */}
        <TabSwitcher 
            tabs={tabs}
            startTabId='presentation'
            onTabChange={setActiveTab} 
            height={60}
            containerClasses={classes.TabSwitcher}
        />

        {/* Содержимое вкладок */}
        <div className={classes.content} ref={contentRef}>
            {activeTab === 'presentation' && (
            <section className={classes.presentation}>
                <div className={classes.presentationGrid}>
                    <div className={classes.presentationCard}>
                        <h3><SvgIcon iconName='pinAngleFill' width={22} position='relative' color='#b80000'/> Для чего это</h3>
                        <p>
                        BotFlow помогает копировать контент из любых Telegram каналов, 
                        автоматически перерабатывать его через нейросети и загружать 
                        в ваши каналы. Позволяет создавать автоматизированные фабрики копирования контента.
                        </p>
                    </div>
                    <div className={classes.presentationCard}>
                        <h3><SvgIcon iconName='lightning' width={22} position='relative' color='#e5da10'/> Возможности</h3>
                        <ul>
                        <li>Парсинг постов из публичных каналов</li>
                        <li>Обработка текста через любого AI агента</li>
                        <li>Автопостинг в целевые каналы</li>
                        <li>Гибкие настройки промптов</li>
                        </ul>
                    </div>
                </div>

                <div className={classes.roadmap}>
                    <h3>Что еще можно реализовать</h3>
                    <div className={classes.roadmapList}>
                        {roadmap.map((item, index) => (
                        <div key={index} className={`${classes.roadmapItem} ${classes[item.status]}`}>
                            <span className={classes.statusIcon}>
                                {item.status === 'completed' && <SvgIcon iconName='chekSquare' width={18} position='relative' color='#00b894'/>}
                                {item.status === 'in-progress' && <SvgIcon iconName='arrowRepeat' width={18} position='relative' color='#fdcb6e'/>}
                                {item.status === 'planned' && <SvgIcon iconName='hourglass' width={18} position='relative' color='rgb(41, 95, 204)'/>}
                            </span>
                            <span className={classes.roadmapText}> {item.text} </span>
                            <span className={classes.typeTag}>
                                {item.type === 'frontend' && 'Frontend'}
                                {item.type === 'backend' && 'Backend'}
                            </span>
                        </div>
                        ))}
                    </div>
                </div>
            </section>
            )}

            {activeTab === 'tech' && (
            <section className={classes.tech}>
                <div className={classes.techGrid}>
                {Object.entries(techStack).map(([category, technologies]) => (
                    <div className={classes.techCardWrapper} key={category}>
                        <div className={classes.techCard}>
                            <h4>{category}</h4>
                            <div className={classes.techTags}>
                                {technologies.map((tech) => (
                                <span key={tech} className={classes.techTag}>
                                    {tech}
                                </span>
                                ))}
                            </div>
                        </div>                        
                    </div>

                ))}
                </div>
                <div className={classes.techNote}>
                <p>P.S. Проект изначально создавался для портфолио и для улучшения своих навыков как разработчика. Изначально проект планировался как приложение для индивидуального пользования, но было желание развиваться в web-разработку, из-за этого архитектура выглядит странно: бэк на node.js, хранение данных в локальных файлах, а интерфейс в браузере.</p>
                </div>
            </section>
            )}

            {activeTab === 'guide' && (
            <section className={classes.guide}>
                <div className={classes.guideSteps}>
                {guideSteps.map((step) => (
                    <div key={step.step} className={classes.guideStep}>
                    
                    <div className={classes.stepContent}>
                        <div className={classes.stepHeader}>
                            <div className={classes.stepNumber}>{step.step}</div>
                            <h4>{step.title}</h4>
                        </div>
                        <p>{step.description}</p>
                        {step.code && (
                        <div className={classes.codeBlock}>
                            <pre>
                            <code>{step.code}</code>
                            </pre>
                        </div>
                        )}
                        {step.screenshot && (
                        <div className={classes.screenshotPlaceholder} style={step.imgStyles}>
                            <div className={classes.screenshotBox}>
                                <img src={step.screenshot} alt="" />
                            </div>
                        </div>
                        )}
                    </div>
                    </div>
                ))}
                </div>
            </section>
            )}

            {activeTab === "overview" && (
            <section className={classes.overviewSection}>
                <h2 className={classes.overviewTitle}>Обзор возможностей</h2>

                {/* видео */}
                <div className={classes.videoGrid}>
                    <div className={classes.videoItem} onClick={() => openVideo('video3')}>
                        <div className={classes.previewContainer}>
                            <img src="./video3-preview.png" alt="video3" />
                        </div>
                        <p className={classes.videoCaption}>Обзор приложения</p>
                    </div>
                    <div className={classes.videoItem} onClick={() => openVideo('video2')}>
                        <div className={classes.previewContainer}>
                            <img src="./video2-preview.png" alt="video2" />
                        </div>
                        <p className={classes.videoCaption}>Работа одного аккаунта</p>
                    </div>
                    <div className={classes.videoItem} onClick={() => openVideo('video1')}>
                        <div className={classes.previewContainer}>
                            <img src="./video1-preview.png" alt="video1" />
                        </div>
                        <p className={classes.videoCaption}>Одновременная работа двух аккаунтов</p>
                    </div>
                </div>

                {/* скрины */}
                <div className={classes.screenshots}>
                <h3 className={classes.screenshotsTitle}>Скриншоты интерфейса</h3>
                <div className={classes.screenshotGrid}>
                    <img src="./settings.png" alt="Настройки" onClick={() => openPhoto('settings')}/>
                    <img src="./schemes.png" alt="Схемы обработчиков" onClick={() => openPhoto("schemes")}/>
                    <img src="./channel.png" alt="Канал" onClick={() => openPhoto('channel')}/>
                    <img src="./parsed channels.png" alt="Обнаруженные каналы" onClick={() => openPhoto('parsedChannel')}/>
                </div>
                </div>
            </section>
            )}
        </div>

        {/* Контакты */}
        <div className={classes.feedback}>
            <div className={classes.feedbackContent}>
            <p>
                Проект в разработке. Если есть вопросы или предложения — пишите.
            </p>
            <div className={classes.contactLinks}>
                <div className={classes.contactLinkWrapper}>
                    <a href="mailto:pereverzin.evgeniy2@yandex.ru" className={classes.contactLink}>
                        <SvgIcon iconName='email' width={24} left={12} top={6}/> 
                        Email
                    </a>
                </div>
                <div className={classes.contactLinkWrapper}>
                    <a href="https://t.me/xxEvgeniy" target="_blank" className={classes.contactLink} rel="noreferrer">
                        <SvgIcon iconName='telegram' width={24} left={12} top={6} />
                        Telegram
                    </a>
                </div>
                <div className={classes.contactLinkWrapper}>
                    <a href="https://github.com/XxEvgeniyxX" target="_blank" className={classes.contactLink} rel="noreferrer">
                        <SvgIcon iconName='gitHub' width={24} left={12} top={6}/>
                        GitHub
                    </a>
                </div>

            </div>
            </div>
        </div>
        </div>        
    </div>

    {videoModal.isOpen && selectedVideo &&
        <ModalMedia 
            type='video'
            aspectRatio={ 1.777778 } 
            onClose={closeVideo}
            videoUrlScript={ videos[selectedVideo].videoUrlScrip }
            videoUrlIframe={ videos[selectedVideo].videoUrlIframe }
            {...("mediaCaptionString" in videos[selectedVideo] && {mediaCaptionString: videos[selectedVideo].mediaCaptionString as string})}
            {...("mediaCaptionElement" in videos[selectedVideo] && {mediaCaptionElement: videos[selectedVideo].mediaCaptionElement as ReactNode})}
        />
    }  
    {photoModal.isOpen && selectedPhoto &&
        <ModalMedia 
            type='photo'
            photoUrl={ photos[selectedPhoto].src }
            photoAlt={ photos[selectedPhoto].alt }
            onClose={ closePhoto }
        />

    }
    </>
  );
};

export default MainPage;