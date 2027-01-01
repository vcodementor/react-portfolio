# The robot as simple shapes in metres, feet on the ground, facing -y. Read by robot_reference.py and ../robot.py.
def build(block, limb, ball, SHELL, FACE, JOINT, BLUE, EYE):
    block((0, 0, 1.24), (0.5, 0.4, 0.4), SHELL)           # head
    block((0, -0.17, 1.24), (0.4, 0.1, 0.25), FACE)
    for x in (-0.09, 0.09):
        ball((x, -0.215, 1.25), 0.034, EYE)
    limb((0, 0, 0.98), (0, 0, 1.08), 0.07, JOINT)          # neck
    block((0, 0, 0.78), (0.42, 0.3, 0.42), SHELL)          # body
    block((0, -0.145, 0.82), (0.17, 0.05, 0.09), BLUE)
    block((0, 0, 0.54), (0.3, 0.24, 0.12), JOINT)          # hips
    for s in (-1, 1):
        ball((s * 0.25, 0, 0.9), 0.075, JOINT)
        limb((s * 0.25, 0, 0.9), (s * 0.4, 0, 0.7), 0.05, SHELL)
        ball((s * 0.4, 0, 0.7), 0.055, JOINT)
        limb((s * 0.4, 0, 0.7), (s * 0.53, 0, 0.5), 0.045, SHELL, 0.06)
        ball((s * 0.555, 0, 0.455), 0.068, JOINT)
        limb((s * 0.11, 0, 0.52), (s * 0.13, 0, 0.3), 0.06, SHELL)
        ball((s * 0.13, 0, 0.3), 0.06, JOINT)
        limb((s * 0.13, 0, 0.3), (s * 0.14, 0, 0.1), 0.055, SHELL, 0.07)
        block((s * 0.14, -0.04, 0.05), (0.16, 0.26, 0.1), BLUE)
