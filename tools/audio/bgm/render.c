// Renders a list of note events through a SoundFont (TinySoundFont, MIT:
// tsf.h beside this file) to raw 32-bit float stereo at 44.1 kHz.
//
// Usage: render <soundfont.sf2> <events.txt> <out.f32> <seconds>
// Events, one a line, sorted by time (seconds):
//   <t> prog <channel> <preset> <drums 0|1>
//   <t> vol  <channel> <0..1>
//   <t> pan  <channel> <0..1>
//   <t> tune <channel> <semitones>
//   <t> on   <channel> <key> <velocity 0..1>
//   <t> off  <channel> <key>
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#define TSF_IMPLEMENTATION
#include "tsf.h"

#define RATE 44100

int main(int argc, char** argv) {
    if (argc < 5) { fprintf(stderr, "usage: render sf2 events out seconds\n"); return 2; }
    tsf* f = tsf_load_filename(argv[1]);
    if (!f) { fprintf(stderr, "cannot load %s\n", argv[1]); return 1; }
    tsf_set_output(f, TSF_STEREO_INTERLEAVED, RATE, 0.0f);
    tsf_set_max_voices(f, 256);
    FILE* in = fopen(argv[2], "r");
    FILE* out = fopen(argv[3], "wb");
    if (!in || !out) { fprintf(stderr, "cannot open files\n"); return 1; }
    long total = (long)(atof(argv[4]) * RATE), done = 0;
    static float buf[2 * 4096];
    char line[256], kind[16];
    double t, a, b, c;
    while (fgets(line, sizeof line, in)) {
        a = b = c = 0;
        if (sscanf(line, "%lf %15s %lf %lf %lf", &t, kind, &a, &b, &c) < 3) continue;
        long until = (long)(t * RATE);
        if (until > total) until = total;
        while (done < until) {
            int n = (int)(until - done > 4096 ? 4096 : until - done);
            tsf_render_float(f, buf, n, 0);
            fwrite(buf, sizeof(float), 2 * n, out);
            done += n;
        }
        int ch = (int)a;
        if (!strcmp(kind, "prog")) tsf_channel_set_presetnumber(f, ch, (int)b, (int)c);
        else if (!strcmp(kind, "vol")) tsf_channel_set_volume(f, ch, (float)b);
        else if (!strcmp(kind, "pan")) tsf_channel_set_pan(f, ch, (float)b);
        else if (!strcmp(kind, "tune")) tsf_channel_set_tuning(f, ch, (float)b);
        else if (!strcmp(kind, "on")) tsf_channel_note_on(f, ch, (int)b, (float)c);
        else if (!strcmp(kind, "off")) tsf_channel_note_off(f, ch, (int)b);
    }
    while (done < total) {
        int n = (int)(total - done > 4096 ? 4096 : total - done);
        tsf_render_float(f, buf, n, 0);
        fwrite(buf, sizeof(float), 2 * n, out);
        done += n;
    }
    fclose(out);
    fclose(in);
    tsf_close(f);
    return 0;
}
