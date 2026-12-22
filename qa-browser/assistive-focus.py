"""Observa mudanças de foco no barramento AT-SPI privado do QA."""
import sys
import pyatspi

targets = iter(sys.argv[1:])
expected = next(targets)


def focus(event):
    global expected
    if not event.detail1 or event.source.name != expected:
        return
    print("AT-SPI OK", expected, flush=True)
    expected = next(targets, None)
    if expected is None:
        pyatspi.Registry.stop()


pyatspi.Registry.registerEventListener(focus, "object:state-changed:focused")
print("READY", flush=True)
pyatspi.Registry.start()
