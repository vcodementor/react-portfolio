// Right edge at camera distance 9 with a 60° field of view, minus the model's width.
export const propX = (aspect) => 9 * Math.tan(Math.PI / 6) * aspect - 3.5;
