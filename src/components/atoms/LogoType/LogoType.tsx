export default function SeasonalLogoType() {
    const month = new Date().getMonth();
    if (month === 11) {
        return (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
                src="/logotypes/amber-christmas.svg"
                alt="amber logo christmas edition"
                width={467}
                height={166}
                loading="lazy"
                decoding="async"
                style={{
                    position: 'relative',
                    width: 'auto',
                    // This image is 150% of the default logo
                    height: '150%',
                    top: '-50%',
                    transform: 'translateX(-4%)',
                }}
            />
        );
    }
    return (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
            src="/logotypes/amber-default.svg"
            alt="amber logo"
            width={445}
            height={111}
            loading="lazy"
            decoding="async"
            style={{ height: '100%', width: 'auto' }}
        />
    );
}
