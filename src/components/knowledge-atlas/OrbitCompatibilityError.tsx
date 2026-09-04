export function OrbitCompatibilityError({
  language,
}: {
  language: 'en' | 'zh'
}) {
  return (
    <div
      data-orbit-compatibility-error
      role="alert"
      className="absolute inset-0 grid place-items-center bg-black p-6 text-center text-white"
    >
      <div className="max-w-md">
        <h2 className="text-xl font-semibold">
          {language === 'zh'
            ? '此设备无法启动轨道场景'
            : 'This device cannot start the Orbit scene'}
        </h2>
        <p className="mt-3 text-sm text-white/70">
          {language === 'zh'
            ? '需要可用的 WebGL2 图形环境。'
            : 'A working WebGL2 graphics environment is required.'}
        </p>
      </div>
    </div>
  )
}
